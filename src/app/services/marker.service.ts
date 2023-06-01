import { Injectable } from '@angular/core';
import { NgElement, WithProperties } from '@angular/elements';
import * as L from 'leaflet';
import { BusinfoComponent } from '../businfo/businfo.component';
import { Bus } from '../models/bus.model';
import { Gen } from '../models/gen.model';
import {
  INACTIVE_COLOR,
  DEFAULT_SIZE_GEN
} from '../global';
import { Pantagruel } from '../models/pantagruel';
import {DataService} from "./data.service";

@Injectable({
  providedIn: 'root',
})
export class MarkerService {
  private _sizeGen = DEFAULT_SIZE_GEN;
  constructor(private dataService: DataService) {}

  drawBus(map: L.Map, data: Pantagruel) : void {
    Object.keys(data.bus).forEach((b) => {
      //Position
      const lon = data.bus[b].coord[0];
      const lat = data.bus[b].coord[1];
      const busIcon = L.circleMarker([lat, lon], {
        radius: 2,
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
      }
      else
        busIcon.setStyle({
          fillColor: '#757575',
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

  drawLoad(map: L.Map, data: Pantagruel) {
    const MAX_POPULATION = this.dataService.getMaxPopulation(data.bus)
    Object.keys(data.load).forEach((l) => {
      //Position
      const lon = data.bus[data.load[l].load_bus].coord[0];
      const lat = data.bus[data.load[l].load_bus].coord[1];
      const loadIcon = L.circleMarker([lat, lon], {
        radius:
          this._getSizeProportionalMax(
            data.bus[data.load[l].load_bus].population,
            MAX_POPULATION
          ) + 3,
      });

      //Colors
      if (data.bus[data.load[l].load_bus].status == 0) {
        console.warn('Inactive load: ' + data.load[l].index);
        loadIcon.setStyle({
          fillColor: INACTIVE_COLOR,
          color: INACTIVE_COLOR,
          fillOpacity: 0.3,
          opacity: 1,
          weight: 0.5,
        });
      }
      else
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

  drawGen(map: L.Map, data: any): void {
    const MAX_PRODUCTION = this.dataService.getMaxProduction(data.gen);
    Object.keys(data.gen).forEach((g) => {
      const lon = data.bus[data.gen[g].gen_bus].coord[0];
      const lat = data.bus[data.gen[g].gen_bus].coord[1];
      this._sizeGen =
        this._getSizeProportionalMax(data.gen[g].pmax, MAX_PRODUCTION) + 3;

      let svgHtml: string;
      if (data.gen[g].gen_status == 0) {
        console.warn('Inactive gen: ' + data.gen[g].index);
        svgHtml = this._crossSquare(data.gen[g]);
      } else if ((data.gen[g].pg / data.gen[g].pmax) * 100 > 94) {
        svgHtml = this._fullSquare(data.gen[g]);
      } else if ((data.gen[g].pg / data.gen[g].pmax) * 100 < 6) {
        svgHtml = this._inactiveStrokeSquare(data.gen[g],);
      } else {
        svgHtml = this._halfStrokeSquare(data.gen[g]);
      }
      const svgIcon = L.divIcon({
        html: svgHtml,
        className: 'svg-icon',
        iconSize: [this._sizeGen, this._sizeGen],
        iconAnchor: [this._sizeGen / 2, this._sizeGen / 2],
        popupAnchor: [0, 0],
      });
      let genIcon = L.marker([lat, lon], {
        icon: svgIcon,
      });
      //TODO: duplicate because svg go above circle
      genIcon.bindPopup(() => this._createPopupWithTab(data, data.bus[data.gen[g].gen_bus]));

      genIcon.addTo(map);
    });
  }

  // Methods for bus draw
  private _createPopupWithTab(data: any, bus: Bus) {
    const businfoEl: NgElement & WithProperties<BusinfoComponent> = document.createElement('businfo-element') as any;
    // Listen to the close event
    businfoEl.addEventListener('closed', () =>
      document.body.removeChild(businfoEl)
    );

    businfoEl.bus1 = bus;
    businfoEl.baseMVA = data.baseMVA;

    // TODO: manage when more than 2 gens/load at a bus with an array

    // get load from bus 1
    Object.keys(data.load).forEach((l) => {
      if (data.load[l].load_bus == bus.index) {
        if (businfoEl.load1 != undefined){
          console.warn('Two load on same bus '+ businfoEl.bus1.index + ', last show !')
        }
        businfoEl.load1 = data.load[l];
        businfoEl.load1.consumeMW = Math.round(((businfoEl.load1.pd * data.baseMVA) + Number.EPSILON) * 100) / 100;
      }
    });

    // get gen from bus 1
    Object.keys(data.gen).forEach((g) => {
      if (data.gen[g].gen_bus == bus.index) {
        if (businfoEl.gen1 == undefined){
          businfoEl.gen1 = data.gen[g];
          businfoEl.gen1.produceMW = Math.round(((businfoEl.gen1.pg * data.baseMVA) + Number.EPSILON) * 100) / 100;
          businfoEl.gen1.maxMW = Math.round(((businfoEl.gen1.pmax * data.baseMVA) + Number.EPSILON) * 100) / 100;
        }
        if (businfoEl.gen1.index != data.gen[g].index){
          businfoEl.gen11 = data.gen[g];
          businfoEl.gen11.produceMW = Math.round(((businfoEl.gen11.pg * data.baseMVA) + Number.EPSILON) * 100) / 100;
          businfoEl.gen11.maxMW = Math.round(((businfoEl.gen11.pmax * data.baseMVA) + Number.EPSILON) * 100) / 100;
        }
        if (businfoEl.gen11 != undefined){
          console.warn('Three gen on same bus '+ businfoEl.bus1.index + ', last show !')
        }
  }
    });

    // search if there is a second bus
    Object.keys(data.bus).forEach((b) => {
      if (data.bus[b].coord.toString() == bus.coord.toString() && data.bus[b].index != bus.index) {
        if (businfoEl.bus2 != undefined){
          console.warn('Third bus at same coord ' + bus.coord + ' , only two first show !')
        }
        businfoEl.bus2 = data.bus[b];
      }
    });

    // find second load and gen
    if (businfoEl.bus2 != undefined){
      Object.keys(data.load).forEach((l) => {
        if (data.load[l].load_bus == businfoEl.bus2.index) {
          if (businfoEl.load2 != undefined){
            console.warn('Two load on same bus '+ businfoEl.bus2.index + ', last show !')
          }
          businfoEl.load2 = data.load[l];
          businfoEl.load2.consumeMW = Math.round(((businfoEl.load2.pd * data.baseMVA) + Number.EPSILON) * 100) / 100;
        }
      });
      Object.keys(data.gen).forEach((g) => {
        if (data.gen[g].gen_bus == businfoEl.bus2.index) {
          if (businfoEl.gen2 == undefined){
            businfoEl.gen2 = data.gen[g];
            businfoEl.gen2.produceMW = Math.round(((businfoEl.gen2.pg * data.baseMVA) + Number.EPSILON) * 100) / 100;
            businfoEl.gen2.maxMW = Math.round(((businfoEl.gen2.pg * data.baseMVA) + Number.EPSILON) * 100) / 100;
          }
          if (businfoEl.gen2.index != data.gen[g].index){
            businfoEl.gen22 = data.gen[g];
            businfoEl.gen22.produceMW = Math.round(((businfoEl.gen11.pg * data.baseMVA) + Number.EPSILON) * 100) / 100;
            businfoEl.gen22.maxMW = Math.round(((businfoEl.gen11.pmax * data.baseMVA) + Number.EPSILON) * 100) / 100;
          }
          if (businfoEl.gen22 != undefined){
            console.warn('Three gen on same bus '+ businfoEl.bus2.index + ', last show !')
          }
      }
      });
    }

    document.body.appendChild(businfoEl);
    return businfoEl;
  }

  // Methods for load draw
  private _getSizeProportionalMax(val: number, maxVal: number): number {
    let radius = (val / maxVal) * 10; // increase difference
    if (radius < 0.01) {
      // set a min
      radius = 0.01;
    }
    return radius + 3; // increase global size
  }


  // Methods for gen draw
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

  private _fullSquare(gen: Gen) {
    const color = this._getColorOfGen(gen);
    return (
      `<svg width="`+ this._sizeGen +`" height="` +this._sizeGen +`">
        <rect width="` +this._sizeGen +`" height="` +this._sizeGen +`" fill="` +color +`"></rect>
        </svg>`
    );
  }

  private _crossSquare(gen: Gen) {
    const color = this._getColorOfGen(gen);
    return (
      `<svg width="` +this._sizeGen +`" height="` +this._sizeGen +`">
        <rect width="` +this._sizeGen +`" height="` +this._sizeGen +`" style="fill:` +INACTIVE_COLOR +`;stroke:` +color +`;stroke-width:2;fill-opacity:1;stroke-opacity:1"></rect>
        <path d="M 0 ` +this._sizeGen +` L ` +this._sizeGen +` 0 L ` +this._sizeGen +` ` +this._sizeGen +`" style="stroke:` +color +`;stroke-width:1;fill-opacity:0;stroke-opacity:1"></path>
        <path d="M 0 0 L` +this._sizeGen +` ` +this._sizeGen +` L ` +this._sizeGen +` 0" style="stroke:` +color +`;stroke-width:1;fill-opacity:0;stroke-opacity:1"></path>
        </svg>`
    );
  }

  private _halfStrokeSquare(gen: Gen) {
    const color = this._getColorOfGen(gen);
    return (
      `<svg width="` +this._sizeGen +`" height="` +this._sizeGen +`">
        <rect width="` +this._sizeGen +`" height="` +this._sizeGen +`" style="fill:` +INACTIVE_COLOR +`;stroke:` +color +`;stroke-width:2;fill-opacity:1;stroke-opacity:1"></rect>
        <path d="M 0 ` +this._sizeGen +` L ` +this._sizeGen +` 0 L ` +this._sizeGen +` ` +this._sizeGen +`" fill="` +color +`"></path>
        </svg>`
    );
  }

  private _halfSquare(gen: Gen) {
    const color = this._getColorOfGen(gen);
    return (
      `<svg>
        <rect width="` +this._sizeGen +`" height="` +this._sizeGen +`" fill="` +INACTIVE_COLOR +`"></rect>
        <path d="M 0 ` +this._sizeGen +` L ` +this._sizeGen +` 0 L ` +this._sizeGen +` ` +this._sizeGen +`" fill="` +color +`"></path>
        </svg>`
    );
  }

  private _inactiveSquare(gen: Gen) {
    return (
      `<svg width="` +this._sizeGen +`" height="` +this._sizeGen +`">
       <rect width="` +this._sizeGen +`" height="` +this._sizeGen +`"  fill="` +INACTIVE_COLOR +`"></rect>
    </svg>`
    );
  }

  private _inactiveStrokeSquare(gen: Gen) {
    const color = this._getColorOfGen(gen);
    return (
      `<svg width="` +this._sizeGen +`" height="` +this._sizeGen +`">
       <rect width="` +this._sizeGen +`" height="` +this._sizeGen +`" style="fill:` +INACTIVE_COLOR +`;stroke:` +color +`;stroke-width:3;fill-opacity:1;stroke-opacity:1"></rect>
    </svg>`
    );
  }

  private _strokeSquare(gen: Gen) {
    const color = this._getColorOfGen(gen);
    return (
      `<svg width="` +this._sizeGen +`" height="` +this._sizeGen +`">
        <rect width="` +this._sizeGen +`" height="` +this._sizeGen +`"  style="fill:black;stroke:` +color +`;stroke-width:3;fill-opacity:0;stroke-opacity:1"></rect>
    </svg>`
    );
  }
}
