import { Injectable } from '@angular/core';
import { NgElement, WithProperties } from '@angular/elements';
import * as L from 'leaflet';
import { BusinfoComponent } from '../businfo/businfo.component';
import { Bus } from '../models/bus.model';
import { Gen } from '../models/gen.model';
import { inactiveColor, sizeGen } from '../models/global';
import { Pantagruel } from '../models/pantagruel';
import { containerService } from './container.service';

@Injectable({
  providedIn: 'root',
})
export class MarkerService {
  private _sizeGen = sizeGen;
  constructor(
    //private popupService: PopupService
    private _containerService: containerService
  ) {}

  private _createPopupWithTab(data: any, bus: Bus) {
    const businfoEl: NgElement & WithProperties<BusinfoComponent> =
      document.createElement('businfo-element') as any;
    // Listen to the close event
    businfoEl.addEventListener('closed', () =>
      document.body.removeChild(businfoEl)
    );
    businfoEl.bus1 = bus;
    businfoEl.baseMVA = data.baseMVA;

    // get load from bus 1
    Object.keys(data.load).forEach((l) => {
      if (data.load[l].load_bus == bus.index) {
        console.log(data.load[l])
        businfoEl.load1 = data.load[l];
      }
    });

    // get gen from bus 1
    Object.keys(data.gen).forEach((g) => {
      if (data.gen[g].gen_bus == bus.index) {
        businfoEl.gen1 = data.gen[g];
      }
    });

    // search if there is a second bus
    Object.keys(data.bus).forEach((b) => {
      if (data.bus[b].coord == bus.coord && data.bus[b].index != bus.index) {
        businfoEl.bus2 = data.bus[b];
      }
    });

    // find second load and gen
    if (businfoEl.bus2 != null){
      Object.keys(data.load).forEach((l) => {
        if (data.load[l].load_bus == businfoEl.bus2.index) {
          businfoEl.load2 = data.load[l];
        }
      });
      Object.keys(data.gen).forEach((g) => {
        if (data.gen[g].gen_bus == businfoEl.bus2.index) {
          businfoEl.gen2 = data.gen[g];
        }
      });
    }

    // Add to the DOM
    document.body.appendChild(businfoEl);
    return businfoEl;
  }

  drawBus(map: L.Map, data: Pantagruel) {
    Object.keys(data.bus).forEach((b) => {
      //Position
      const lon = data.bus[b].coord[0];
      const lat = data.bus[b].coord[1];
      const busIcon = L.circleMarker([lat, lon], {
        radius: 2,
      });

      // Colors
      if (data.bus[b].status == 0)
        busIcon.setStyle({
          fillColor: inactiveColor,
          color: inactiveColor,
          fillOpacity: 1,
          opacity: 1,
        });
      else
        busIcon.setStyle({
          fillColor: '#757575',
          color: '#ffffff',
          fillOpacity: 1,
          opacity: 0,
          weight: 15,
        });

      //busIcon.bindPopup(this.popupService.makeBusPopup(data.bus[b]))
      busIcon.bindPopup(() => this._createPopupWithTab(data, data.bus[b]));
      busIcon.on('click', () => {
        this._containerService.info$.next(this.getInfo(data, data.bus[b]));
        //this._containerService.currentBus$.next(data.bus[b]);
        this._containerService.isSidebarOpen$.next(true);
      });
      busIcon.addTo(map);
    });
  }

  getInfo(data: Pantagruel, bus: Bus): any{
    let info: any = { baseMVA: data.baseMVA, bus1 : bus};
    // get load from bus 1
    Object.keys(data.load).forEach((l) => {
      if (data.load[l].load_bus == bus.index) {
        info.load1 = data.load[l];
      }
    });

    // get gen from bus 1
    Object.keys(data.gen).forEach((g) => {
      if (data.gen[g].gen_bus == bus.index) {
        info.gen1 = data.gen[g];
      }
    });

    // search if there is a second bus
    Object.keys(data.bus).forEach((b) => {
      if (data.bus[b].coord == bus.coord && data.bus[b].index != bus.index) {
        info.bus2 = data.bus[b];
      }
    });

    // find second load and gen
    if (info.bus2 != null){
      Object.keys(data.load).forEach((l) => {
        if (data.load[l].load_bus == info.bus2.index) {
          info.load2 = data.load[l];
        }
      });
      Object.keys(data.gen).forEach((g) => {
        if (data.gen[g].gen_bus == info.bus2.index) {
          info.gen2 = data.gen[g];
        }
      });
    }
      return info;
  }

  drawLoad(map: L.Map, data: Pantagruel, maxPopulation: number) {
    Object.keys(data.load).forEach((l) => {
      //Position
      const lon = data.bus[data.load[l].load_bus].coord[0];
      const lat = data.bus[data.load[l].load_bus].coord[1];
      const loadIcon = L.circleMarker([lat, lon], {
        radius:
          this._getSizeProportionalMax(
            data.bus[data.load[l].load_bus].population,
            maxPopulation
          ) + 3,
      });

      //Colors
      if (data.bus[data.load[l].load_bus].status == 0)
        loadIcon.setStyle({
          fillColor: inactiveColor,
          color: inactiveColor,
          fillOpacity: 0.1,
          opacity: 1,
          weight: 0.5,
        });
      else
        loadIcon.setStyle({
          fillColor: 'grey',
          color: 'black',
          fillOpacity: 0.1,
          opacity: 1,
          weight: 0.5,
        });

      //loadIcon.bindPopup(this.popupService.makeLoadPopup(data.bus[data.load[l].load_bus], data.load[l]));
      /*loadIcon.bindPopup(() => this._createPopupWithTab(data.bus[data.load[l].load_bus]));
      loadIcon.on('click', () => {
        this._openSidePanel(data.bus[data.load[l].load_bus]);
      })*/
      loadIcon.addTo(map);
    });
  }

  drawGen(map: L.Map, data: any, maxProduction: number): void {
    Object.keys(data.gen).forEach((g) => {
      const lon = data.bus[data.gen[g].gen_bus].coord[0];
      const lat = data.bus[data.gen[g].gen_bus].coord[1];
      this._sizeGen =
        this._getSizeProportionalMax(data.gen[g].pmax, maxProduction) + 3;

      let svgHtml: any;
      if ((data.gen[g].pg / data.gen[g].pmax) * 100 > 99) {
        svgHtml = this._fullSquare(data.gen[g], data.bus[data.gen[g].gen_bus]);
      } else if ((data.gen[g].pg / data.gen[g].pmax) * 100 < 6) {
        svgHtml = this._inactiveStrokeSquare(
          data.gen[g],
          data.bus[data.gen[g].gen_bus]
        );
      } else {
        svgHtml = this._halfStrokeSquare(
          data.gen[g],
          data.bus[data.gen[g].gen_bus]
        );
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
      //genIcon.bindPopup(this.popupService.makeGenPopup(data.bus[data.gen[g].gen_bus], data.gen[g]));
      /*genIcon.bindPopup(() => this._createPopupWithTab(data.bus[data.gen[g].gen_bus]));
      genIcon.on('click', () => {
        this._openSidePanel(data.bus[data.gen[g].gen_bus]);
      })*/
      //TODO: duplicate because svg go above circole
      genIcon.bindPopup(() => this._createPopupWithTab(data, data.bus[data.gen[g].gen_bus]));
      genIcon.on('click', () => {
        //this._containerService.currentBus$.next(data.bus[data.gen[g].gen_bus]);
        this._containerService.info$.next(this.getInfo(data, data.bus[data.gen[g].gen_bus]));
        this._containerService.isSidebarOpen$.next(true);
      });

      genIcon.addTo(map);
    });
  }

  private _getSizeProportionalMax(val: number, maxVal: number): number {
    let radius = (val / maxVal) * 10; // increase difference
    if (radius < 0.01) {
      // set a min
      radius = 0.01;
    }
    return radius + 3; // increase global size
  }

  private _getColorOfGen(gen: Gen, bus: Bus) {
    let color = '#000000';
    if (bus.status == 0) {
      console.log('Inactive bus: ' + bus.index);
      color = inactiveColor;
    } else if (gen.category == 'C') color = '#ac4022';
    else if (gen.category == 'F') color = '#afafaf';
    else if (gen.category == 'G') color = '#ff9f36';
    else if (gen.category == 'H') color = '#008cff';
    else if (gen.category == 'N') color = '#ff0000';
    else if (gen.category == 'O') color = '#a233ff';
    else if (gen.category == 'R') color = '#6aff43';
    else if (gen.category == 'X') color = '#000000';

    return color;
  }

  private _fullSquare(gen: Gen, bus: Bus) {
    const color = this._getColorOfGen(gen, bus);
    return (
      `<svg width="` +
      this._sizeGen +
      `" height="` +
      this._sizeGen +
      `">
        <rect width="` +
      this._sizeGen +
      `" height="` +
      this._sizeGen +
      `" fill="` +
      color +
      `"></rect>
        </svg>`
    );
  }

  private _halfStrokeSquare(gen: Gen, bus: Bus) {
    const color = this._getColorOfGen(gen, bus);
    return (
      `<svg width="` +
      this._sizeGen +
      `" height="` +
      this._sizeGen +
      `">
        <rect width="` +
      this._sizeGen +
      `" height="` +
      this._sizeGen +
      `" style="fill:` +
      inactiveColor +
      `;stroke:` +
      color +
      `;stroke-width:1;fill-opacity:1;stroke-opacity:1"></rect>
        <path d="M 0 ` +
      this._sizeGen +
      ` L ` +
      this._sizeGen +
      ` 0 L ` +
      this._sizeGen +
      ` ` +
      this._sizeGen +
      `" fill="` +
      color +
      `"></path>
        </svg>`
    );
  }

  private _halfSquare(gen: Gen, bus: Bus) {
    const color = this._getColorOfGen(gen, bus);
    return (
      `<svg>
        <rect width="` +
      this._sizeGen +
      `" height="` +
      this._sizeGen +
      `" fill="` +
      inactiveColor +
      `"></rect>
        <path d="M 0 ` +
      this._sizeGen +
      ` L ` +
      this._sizeGen +
      ` 0 L ` +
      this._sizeGen +
      ` ` +
      this._sizeGen +
      `" fill="` +
      color +
      `"></path>
        </svg>`
    );
  }

  private _inactiveSquare(gen: Gen, bus: Bus) {
    return (
      `<svg width="` +
      this._sizeGen +
      `" height="` +
      this._sizeGen +
      `">
       <rect width="` +
      this._sizeGen +
      `" height="` +
      this._sizeGen +
      `"  fill="` +
      inactiveColor +
      `"></rect>
    </svg>`
    );
  }

  private _inactiveStrokeSquare(gen: Gen, bus: Bus) {
    const color = this._getColorOfGen(gen, bus);
    return (
      `<svg width="` +
      this._sizeGen +
      `" height="` +
      this._sizeGen +
      `">
       <rect width="` +
      this._sizeGen +
      `" height="` +
      this._sizeGen +
      `" style="fill:` +
      inactiveColor +
      `;stroke:` +
      color +
      `;stroke-width:1;fill-opacity:1;stroke-opacity:1"></rect>
    </svg>`
    );
  }

  private _strokeSquare(gen: Gen, bus: Bus) {
    const color = this._getColorOfGen(gen, bus);
    return (
      `<svg width="` +
      this._sizeGen +
      `" height="` +
      this._sizeGen +
      `">
        <rect width="` +
      this._sizeGen +
      `" height="` +
      this._sizeGen +
      `"  style="fill:black;stroke:` +
      color +
      `;stroke-width:3;fill-opacity:0;stroke-opacity:1"></rect>
    </svg>`
    );
  }
}
