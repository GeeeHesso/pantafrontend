import {Injectable} from '@angular/core';
import {NgElement, WithProperties} from '@angular/elements';
import * as L from 'leaflet';
import {BusinfoComponent} from '../businfo/businfo.component';
import {Bus} from '../models/bus.model';
import {Gen} from '../models/gen.model';
import {
  INACTIVE_COLOR,
  DEFAULT_SIZE_GEN, DEFAULT_SIZE_LOAD, DEFAULT_COLOR_GEN, DEFAULT_COLOR_BUS
} from '../global';
import {Pantagruel} from '../models/pantagruel';
import {DataService} from "./data.service";
import {LatLngExpression} from "leaflet";

@Injectable({
  providedIn: 'root',
})
export class BusService {
  private _sizeGen = DEFAULT_SIZE_GEN;
  private _colorGen = DEFAULT_COLOR_GEN;

  constructor(private _dataService: DataService) {
  }

  /**
   * Draw bus (simple grey disk) on the map
   * @param map
   * @param data Pantagruel reprocessed data
   */
  drawBus(map: L.Map, data: Pantagruel) {
    Object.keys(data.bus).forEach((b) => {
      //Position TODO: why lat long reverse ? [1][0]
      const latlon: LatLngExpression = [data.bus[b].coord[1], data.bus[b].coord[0]]
      const busIcon = L.circleMarker(latlon, {
        radius: 2,
        pane: 'markerPane' // explicit position
      });

      // Colors
      if (data.bus[b].status == 0) {
        console.warn('Inactive bus: ' + data.bus[b].index);
        busIcon.setStyle({
          fillColor: INACTIVE_COLOR,
          color: INACTIVE_COLOR,
          fillOpacity: 1,
          opacity: 1,
        });
      } else
        busIcon.setStyle({
          fillColor: DEFAULT_COLOR_BUS,
          color: '#ffffff',
          fillOpacity: 1,
          // invisible stoke to easily click on it
          opacity: 0,
          weight: 15,
        });

      busIcon.bindPopup(() => this._createPopupWithTab(data, data.bus[b]));
      busIcon.addTo(map);
    });
  }

  /**
   * Draw load (circle) on the map
   * @param map
   * @param data Pantagruel reprocessed data
   * @param showSize boolean to define a proportional size or not (population)
   */
  drawLoad(map: L.Map, data: Pantagruel, showSize: boolean) {
    Object.keys(data.load).forEach((l) => {
      //TODO: uncomment return to hide load when there is a transformer
      if (data.bus[data.load[l].load_bus].transformer) {
        //return
      }

      //Position
      const latlon: LatLngExpression = [data.load[l].coord[0], data.load[l].coord[1]]
      const loadIcon = L.circleMarker(latlon, {
        radius: showSize ? this._getSizeProportionalMax(data.load[l].pop , this._dataService.BUS_MAX_POP) + 3 : DEFAULT_SIZE_LOAD,
        pane: 'shadowPane'
      });

      // Style
      if (data.bus[data.load[l].load_bus].status == 0) {
        console.warn('Inactive load: ' + data.load[l].index);
        loadIcon.setStyle({
          fillColor: INACTIVE_COLOR,
          color: INACTIVE_COLOR,
          fillOpacity: 0.3,
          opacity: 1,
          weight: 0.5,
        });
      } else
        loadIcon.setStyle({
          fillColor: 'grey',
          color: 'black',
          fillOpacity: 0.1,
          opacity: 1,
          weight: 0.5,
        });

      loadIcon.addTo(map);
    });
  }

  /**
   * Draw generators (square) on the map
   * @param map
   * @param data Pantagruel reprocessed data
   * @param showIcon boolean to construct different icon (actual production)
   * @param showSize boolean to construct proportional size (max production)
   * @param showColor boolean to construct icon with different color (category)
   */
  drawGen(map: L.Map, data: any, showIcon: boolean, showSize: boolean, showColor: boolean): void {
    Object.keys(data.gen).forEach((g) => {
      if (showSize){
        this._sizeGen = this._getSizeProportionalMax(data.gen[g].maxMW, this._dataService.GEN_MAX_MAX_PROD) + 7;
      } else {
        this._sizeGen = DEFAULT_SIZE_GEN
      }

      // Color and type of icon (with cross inactive, full >94, half 6<X<94, empty <6)
      if (showColor){
        this._colorGen = this._getColorOfGen(data.gen[g]);
      } else {
        this._colorGen = DEFAULT_COLOR_GEN
      }

      let svgHtml: string = this._fullSquare(data.gen[g]);
      if (showIcon){
        if (data.gen[g].gen_status == 0) {
          console.warn('Inactive gen: ' + data.gen[g].index);
          svgHtml = this._crossSquare(data.gen[g]);
        } else if ((data.gen[g].pg / data.gen[g].pmax) * 100 > 94) {
          svgHtml = this._fullSquare(data.gen[g]);
        } else if ((data.gen[g].pg / data.gen[g].pmax) * 100 < 6) {
          svgHtml = this._strokeSquare(data.gen[g]);
        } else {
          svgHtml = this._halfStrokeSquare(data.gen[g]);
        }
      }

      // Size of icon
      const svgIcon = L.divIcon({
        html: svgHtml,
        className: 'svg-icon',
        //iconSize: [this._sizeGen, this._sizeGen],
        iconAnchor: [this._sizeGen / 2, this._sizeGen / 2],
        popupAnchor: [0, 0],
      });
      let genIcon = L.marker(data.gen[g].coord, {
        icon: svgIcon,
        pane: 'shadowPane' // important to force bus go over svg (to bind popup)
      });

      genIcon.addTo(map);
    });
  }

  /**
   * Popup with bus information construction
   * @param data
   * @param bus
   * @private
   */
  private _createPopupWithTab(data: any, bus: Bus) {
    const businfoEl: NgElement & WithProperties<BusinfoComponent> = document.createElement('businfo-element') as any;
    // Listen to the close event
    businfoEl.addEventListener('closed', () =>
      document.body.removeChild(businfoEl)
    );

    businfoEl.buses = []
    businfoEl.transformers = []
    if (bus.index == 2774){
      console.log(bus.transformer)
    }

    Object.keys(data.branch).forEach(br => {
      if (data.branch[br].transformer == true){
        if (bus.index == data.branch[br].f_bus || bus.index == data.branch[br].t_bus) {
          businfoEl.transformers.push(data.branch[br])
        }
      }
    })

    businfoEl.buses.push(bus)
    // search bus at the same coord
    Object.keys(data.bus).forEach((b) => {
      // if find a bus with same coord bus it's not the same, add tot lsit of bu
      if (data.bus[b].coord.toString() == bus.coord.toString() && data.bus[b].index != bus.index) {
        console.log("find an other bus at: "+ bus.coord.toString()+" others is " + bus.index + " new is " + data.bus[b].index)
          businfoEl.buses.push(data.bus[b])
          // if this other bus has a trasnformer, add to list of transformer
          if (data.bus[b].transformer){
            //console.log("second has a the transfo: "+ data.bus[b].transformer.index)
            //businfoEl.transformers.push(data.bus[b].transformer)
          }
      }
    });
    document.body.appendChild(businfoEl);
    return businfoEl;
  }

  /**
   * Calculate the size of an element according to max
   * @param val
   * @param maxValue
   * @private
   */
  private _getSizeProportionalMax(val: number, maxValue: number): number {
    let radius = (val / maxValue) * 10; // increase difference
    if (radius < 0.01) {
      // set a min
      radius = 0.01;
    }
    return radius + 3; // increase global size
  }


  /**
   * Define the color of a gen based on his category
   * @param gen
   * @private
   */
  private _getColorOfGen(gen: Gen) {
    let color = '#000000';
    if (gen.category == 'C') color = '#ac4022';
    else if (gen.category == 'F') color = '#afafaf';
    else if (gen.category == 'G') color = '#ff9f36';
    else if (gen.category == 'H') color = '#008cff';
    else if (gen.category == 'N') color = '#ff0000';
    else if (gen.category == 'O') color = '#a233ff';
    else if (gen.category == 'R') color = '#6aff43';
    else if (gen.category == 'X') color = '#000000';

    return color;
  }

  /**
   * Generator SVG object when it is more than 94
   * @param gen
   * @private
   */
  private _fullSquare(gen: Gen) {
    return (
      `<svg width="` + this._sizeGen + `" height="` + this._sizeGen + `" style="display: block">
        <rect width="` + this._sizeGen + `" height="` + this._sizeGen + `" fill="` + this._colorGen + `"></rect>
        </svg>`
    );
  }

  /**
   * Generator SVG object when it is inactive (stroke colored)
   * @param gen
   * @private
   */
  private _crossSquare(gen: Gen) {
    return (
      `<svg width="` + this._sizeGen + `" height="` + this._sizeGen + `" style="display: block">
        <rect width="` + this._sizeGen + `" height="` + this._sizeGen + `" style="fill:` + INACTIVE_COLOR + `;stroke:` + this._colorGen + `;stroke-width:2;fill-opacity:1;stroke-opacity:1"></rect>
        <path d="M 0 ` + this._sizeGen + ` L ` + this._sizeGen + ` 0 L ` + this._sizeGen + ` ` + this._sizeGen + `" style="stroke:` + this._colorGen + `;stroke-width:1;fill-opacity:0;stroke-opacity:1"></path>
        <path d="M 0 0 L` + this._sizeGen + ` ` + this._sizeGen + ` L ` + this._sizeGen + ` 0" style="stroke:` + this._colorGen + `;stroke-width:1;fill-opacity:0;stroke-opacity:1"></path>
        </svg>`
    );
  }

  /**
   * Generator SVG object when it is between 6 and 94 % (stroke colored)
   * @param gen
   * @private
   */
  private _halfStrokeSquare(gen: Gen) {
    return (
      `<svg width="` + this._sizeGen + `" height="` + this._sizeGen + `" style="display: block">
        <rect width="` + this._sizeGen + `" height="` + this._sizeGen + `" style="fill:` + INACTIVE_COLOR + `;stroke:` + this._colorGen + `;stroke-width:2;fill-opacity:1;stroke-opacity:1"></rect>
        <path d="M 0 ` + this._sizeGen + ` L ` + this._sizeGen + ` 0 L ` + this._sizeGen + ` ` + this._sizeGen + `" fill="` + this._colorGen + `"></path>
        </svg>`
    );
  }

  /**
   * Generator SVG object when it is less than 6% (stroke colored)
   * @param gen
   * @private
   */
  private _strokeSquare(gen: Gen) {
    return (
      `<svg width="` + this._sizeGen + `" height="` + this._sizeGen + `" style="display: block">
       <rect width="` + this._sizeGen + `" height="` + this._sizeGen + `" style="fill:` + INACTIVE_COLOR + `;stroke:` + this._colorGen + `;stroke-width:3;fill-opacity:1;stroke-opacity:1"></rect>
    </svg>`
    );
  }
}
