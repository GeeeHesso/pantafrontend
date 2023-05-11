import { Injectable } from '@angular/core';
import * as L from 'leaflet';
import { PopupService } from './popup.service';
import {Pantagruel} from "../models/pantagruel";
import {inactiveColor} from "../models/global";
import {Gen} from "../models/gen.model";
import {Bus} from "../models/bus.model";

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

      if (data.bus[b].status == 0)
        circle.setStyle({fillColor: inactiveColor, color: inactiveColor, fillOpacity: 1, opacity: 1});
      else
      circle.setStyle({fillColor: 'DarkGrey', color: 'DarkGrey', fillOpacity: 1, opacity: 1});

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

      if (data.bus[data.load[l].load_bus].status == 0)
        circle.setStyle({fillColor: inactiveColor, color: inactiveColor, fillOpacity: 0.1, opacity: 1, weight: 0.5});
      else
        circle.setStyle({fillColor: 'grey', color: 'black', fillOpacity: 0.1, opacity: 1, weight: 0.5});

      circle.bindPopup(this.popupService.makeLoadPopup(data.bus[data.load[l].load_bus], data.load[l]));
      circle.addTo(map);
    })
  }

  drawGen(map: L.Map, data: any, maxPopulation: number): void {
    Object.keys(data.gen).forEach(g => {
      const lon = data.bus[data.gen[g].gen_bus].coord[0];
      const lat = data.bus[data.gen[g].gen_bus].coord[1];
      const size = 10;
      //const size = this._getRadius(data.bus[data.gen[g].gen_bus].population, maxPopulation)+3;

      let html: any;
      if (data.gen[g].pg/data.gen[g].pmax*100 > 99){
        html = this._fullSquare(data.gen[g], data.bus[data.gen[g].gen_bus]);
      } else if (data.gen[g].pg/data.gen[g].pmax*100 < 6){
        html = this._emptySquare(data.gen[g], data.bus[data.gen[g].gen_bus]);
      } else {
        html = this._halfSquare(data.gen[g], data.bus[data.gen[g].gen_bus]);
      }
      const svgIcon = L.divIcon({
        html: html,
        className: "svg-icon",
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        popupAnchor: [0, 0],
      });
      let icon = L.marker([lat, lon], {
        icon: svgIcon
          /*new Icon({
            iconSize: [size, size],
            iconAnchor: [size / 2, size / 2],
            popupAnchor: [0, 0],
            iconUrl: 'assets/icon/squareBlack.svg'
            //iconUrl: this._getIconUrlByType(data.gen[g].type)
            //iconUrl: this._getIconUrlByPercent(data.gen[g].pg, data.gen[g].pmax)
          })*/
      });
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

  private _getColorOfGen(gen: Gen, bus: Bus){
    let color = "Yellow"; //TODO: define color
    if (bus.status == 0) {
      console.log("Inactive bus: " + bus.index)
      color = inactiveColor;
    }
    else if (gen.category == "C")
      color = "Sienna"
    else if (gen.category == "F")
      color = "DimGrey"
    else if  (gen.category == "G")
      color = "Orange"
    else if  (gen.category == "H")
      color = "Blue"
    else if  (gen.category == "N")
      color = "Red"
    else if  (gen.category == "O")
      color = "MediumOrchid"
    else if  (gen.category == "R")
      color = "Green"
    else if  (gen.category == "X")
      color = "Black"

    return color;
  }


  private _fullSquare(gen: Gen, bus: Bus){
    const color = this._getColorOfGen(gen, bus);
    return `<svg viewBox="0 96 960 960" xmlns="http://www.w3.org/2000/svg">
        <path d="M120 936V216h720v720H120Z" fill="`+ color +`"></path>
        </svg>`
  }

  private _halfSquare(gen: Gen, bus: Bus){
    const color = this._getColorOfGen(gen, bus);
    return `<svg height="10" width="10" xmlns="http://www.w3.org/2000/svg">
        <path d="M 0 0 l 0 150 l 150 -150 l 0 150" fill="`+ color +`"></path>
        </svg>`
  }

  private _emptySquare(gen: Gen, bus: Bus){
    const color = this._getColorOfGen(gen, bus);
    return `<svg width="10" height="10">
  <rect  width="10" height="10"
              style="fill:black;stroke:`+ color +`;stroke-width:3;fill-opacity:0;stroke-opacity:1" />
</svg>`
  }
}
