import { Injectable } from '@angular/core';
import * as L from 'leaflet';
import { PopupService } from './popup.service';
import {Icon} from "leaflet";
import {Pantagruel} from "../models/pantagruel";

@Injectable({
  providedIn: 'root'
})
export class MarkerService {
  constructor(
    private popupService: PopupService
  ) {
  }

  drawBus(map: L.Map, data: Pantagruel, maxPopulation: number) {
    Object.keys(data.bus).forEach(b => {
      const lon = data.bus[b].coord[0];
      const lat = data.bus[b].coord[1];
      const circle = L.circleMarker([lat, lon], {
        //radius: (MarkerService.scaledRadius(data.bus[b].population, maxPopulation))
        radius: 0.5
      });
      circle.setStyle({fillColor: 'grey', color: 'grey', fillOpacity: 1, opacity: 1});
      circle.bindPopup(this.popupService.makeBusPopup(data.bus[b]));
      circle.addTo(map);
    })
  }

  drawLoad(map: L.Map, data: Pantagruel, maxPopulation: number) {
    Object.keys(data.load).forEach(l => {
      const lon = data.bus[data.load[l].load_bus].coord[0];
      const lat = data.bus[data.load[l].load_bus].coord[1];
      const circle = L.circleMarker([lat, lon], {
        radius: 5
        //radius: (this._getRadius(data.bus[data.load[l].load_bus].population, maxPopulation))+3
      });
      circle.setStyle({fillColor: 'grey', color: 'black', fillOpacity: 0.1, opacity: 1, weight: 0.5});
      circle.bindPopup(this.popupService.makeLoadPopup(data.bus[data.load[l].load_bus], data.load[l]));
      circle.addTo(map);
    })
  }

  drawGen(map: L.Map, data: any, maxPopulation: number): void {
    Object.keys(data.gen).forEach(g => {
      const lon = data.bus[data.gen[g].gen_bus].coord[0];
      const lat = data.bus[data.gen[g].gen_bus].coord[1];
      const size = 5;
      //const size = this._getRadius(data.bus[data.gen[g].gen_bus].population, maxPopulation)+3;
      let icon = L.marker([lat, lon], {
        icon:
          new Icon({
            iconSize: [size, size],
            iconAnchor: [size / 2, size / 2],
            popupAnchor: [0, 0],
            iconUrl: 'assets/icon/squareBlack.svg'
            //iconUrl: this._getIconUrlByType(data.gen[g].type)
            //iconUrl: this._getIconUrlByPercent(data.gen[g].pg, data.gen[g].pmax)
          })
      });
      /*if (data.bus[data.gen[g].gen_bus].index == 4519){
        icon = L.marker([lat, lon], {
          icon:
            new Icon({
              iconSize: [size, size],
              iconAnchor: [size / 2, size / 2],
              popupAnchor: [0, 0],
              iconUrl: 'assets/icon/squareDarkOrange.svg'
            })
        });
      }*/
      icon.bindPopup(this.popupService.makeGenPopup(data.bus[data.gen[g].gen_bus], data.gen[g]));
      icon.addTo(map);
    })
  }

  private _getRadius(val: number, maxVal: number): number {
    let radius = (val / maxVal) * 10; // increase difference
    if (radius < 0.01){ // set a min
      radius = 0.01;
    }
    return radius + 3; // increase global size
  }

  private _getIconUrlByPercent(pg: number, pmax: number){
    if (pg == 0){
      return 'assets/icon/squareBlack.svg'
    }
    const percent = pg/pmax * 100;
    if (percent < 50){
      return 'assets/icon/squareBlue.svg'
    }
    if (percent < 60){
      return 'assets/icon/squareDodgerBlue.svg'
    }
    if (percent < 70){
      return 'assets/icon/squareGreen.svg'
    }
    if (percent < 80){
      return 'assets/icon/squareLimeGreen.svg'
    }
    if (percent < 90){
      return 'assets/icon/squareGold.svg'
    }
    if (percent < 99){
      return 'assets/icon/squareDarkOrange.svg'
    }
      return 'assets/icon/squareRed.svg'

  }

  private _getIconUrlByType(genType: string) {
    if (genType.includes('hydro') || genType.includes('Hydro'))
      return 'assets/icon/squareBlue.svg'
    if (genType.includes('fossil')
      || genType.includes('coal')
      || genType.includes('Coal')
      || genType.includes('Oil')) {
      return 'assets/icon/squareBrown.svg'
    }
    if (genType.includes('nuclear')) {
      return 'assets/icon/squareYellow.svg'
    }
    if (genType.includes('Gas')) {
      return 'assets/icon/squarePink.svg'
    }
    if (genType.includes('biomass') || genType.includes('Biomass'))
      return 'assets/icon/squareGreen.svg'
    if (genType.includes('other'))
      return 'assets/icon/squareBlack.svg'

    return 'assets/icon/squareRed.svg'
  }
}
