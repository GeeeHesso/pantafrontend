import {Injectable} from '@angular/core';
import * as L from "leaflet";
import {INACTIVE_COLOR} from "../global";
import {Branch} from "../models/branch.model";
import {NgElement, WithProperties} from "@angular/elements";
import {BranchinfoComponent} from "../branchinfo/branchinfo.component";
import {DataService} from "./data.service";

@Injectable({
  providedIn: 'root'
})
export class LineService {
  private _basePF!: number;

  constructor(private dataService: DataService) {}

  drawBranch(map: L.Map, data: any): void {
    const MIN_PF = this.dataService.getMinPf(data.branch)
    const MAX_PF = this.dataService.getMaxPf(data.branch)
    this._basePF = this._getBasePf(MIN_PF, MAX_PF)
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

      data.branch.properties.loadInjected =  Math.round(((Math.abs(data.branch.properties.pf) / data.branch.properties.rate_a) + Number.EPSILON) * 100) / 100
      data.branch.properties.totalPowerMW = Math.round(((Math.abs(data.branch.properties.pf) * data.baseMVA) + Number.EPSILON) * 100) / 100
      data.branch.properties.losses = Math.round((Math.abs(data.branch.properties.pf) - Math.abs(data.branch.properties.pt) + Number.EPSILON) * 100) / 100

      // Style of branch
        let branchLayer = L.geoJSON(data.branch, {
          style: () => ({
            weight: this._getWidth(data.branch.properties.rate_a),
            opacity: 1,
            color: this._getColorOfBranch(data.branch[b], data.branch.properties.loadInjected, MAX_PF),
          })
        });

        branchLayer.bindPopup(() => this._createPopupWithTab(data.branch.properties));
        map.addLayer(branchLayer)
    })
  }

  private _createPopupWithTab(branch: Branch) {
    const branchInfoEl: NgElement & WithProperties<BranchinfoComponent> = document.createElement('branchinfo-element') as any;
    // Listen to the close event
    branchInfoEl.addEventListener('closed', () =>
      document.body.removeChild(branchInfoEl)
    );

    branchInfoEl.branch = branch;
    document.body.appendChild(branchInfoEl);
    return branchInfoEl;
  }

  private _getBasePf(min: number, max: number) {
    return max - min
  }

  private _getColorOfBranch(branch: Branch, load: number, maxPf: number) {
    // Inactive branches
    if (branch.br_status == 0) {
      console.warn("Inactive branch: " + branch.index)
      return INACTIVE_COLOR
    }

    const percentage = load / maxPf * 100
    let r = 255;
    let g = 255;
    let b = 255;

    if (percentage == 50) {
      r = 0;
      b = 0;
    }
    if (percentage < 50) {
      r = 0;
      if (percentage < 25) {
        g = percentage / 25 * 255
      } else {
        b = 255 - ((percentage - 25) / 25 * 255)
      }
    } else {
      b = 0;
      if (percentage < 75) {
        r = (percentage - 50) / 25 * 255
      } else {
        g = 255 - ((percentage - 75) / 25 * 255)
      }
    }
    return this._rgbToHex(Math.round(r), Math.round(g), Math.round(b))
  }

  private _componentToHex(c: number) {
    let hex = c.toString(16)
    return hex.length == 1 ? "0" + hex : hex
  }

  private _rgbToHex(r: number, g: number, b: number) {
    return "#" + this._componentToHex(r) + this._componentToHex(g) + this._componentToHex(b)
  }

  private _getWidth(val: number): number {
    let width = val / 4; // increase difference
    if (width < 2) { // set a min
      width = 2;
    }
    if (width > 5) { // set a min
      width = 5;
    }
    return width; // increase global size
  }
}
