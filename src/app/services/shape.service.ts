import { Injectable } from '@angular/core';
import {PopupService} from "./popup.service";
import * as L from "leaflet";

@Injectable({
  providedIn: 'root'
})
export class ShapeService {
  constructor(
    private popupService: PopupService
  ) { }

  drawBranch(map: L.Map, data: any): void {
    Object.keys(data.branch).forEach(b => {
      data.branch.properties = data.branch[b]
      data.branch.type = "Feature";
      data.branch.geometry = {
        "type": "MultiPolygon",
        "coordinates": [[[
          data.bus[data.branch[b].f_bus].coord,
          data.bus[data.branch[b].t_bus].coord
        ]]
        ]
      }

      let color = 'grey';
      if (data.branch[b].br_status == 0)
        color = 'lime'

      let branchLayer = L.geoJSON(data.branch, {
        style: () => ({
          weight: 3,
          //weight: this._getWidth(data.branch.properties.rate_a),
          opacity: 1,
          color: color,
          //color: this._getColor(data.branch[b].pf, data.branch[b].rate_a),
        })
      });
      branchLayer.bindPopup(this.popupService.makeBranchPopup(data.branch.properties))
      map.addLayer(branchLayer);
    })
  }

  private _getColor(pf: number, rate_a: number){
    const percent = pf/rate_a * 100;
    if (percent < 10){
      return "blue"
    }
    if (percent < 30){
      return "DodgerBlue"
    }
    if (percent < 40){
      return "Green"
    }
    if (percent < 60){
      return "LimeGreen"
    }
    if (percent < 70){
      return "Gold"
    }
    if (percent < 80){
      return "darkorange"
    }
    if (percent < 90){
      return "red"
    }
      return "black"
  }

  private _getWidth(val: number): number {
    console.log(val)
    let width = val/4; // increase difference
    if (width < 2){ // set a min
      width = 2;
    }
    if (width > 5){ // set a min
      width = 5;
    }
    return width; // increase global size
  }
}
