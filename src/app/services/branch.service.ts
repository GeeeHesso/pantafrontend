import {Injectable} from '@angular/core';
import * as L from "leaflet";
import {INACTIVE_COLOR} from "../global";
import {Branch} from "../models/branch.model";
import {NgElement, WithProperties} from "@angular/elements";
import {BranchinfoComponent} from "../branchinfo/branchinfo.component";
import {DataService} from "./data.service";
import {Pantagruel} from "../models/pantagruel";

@Injectable({
  providedIn: 'root'
})
export class BranchService {
  private _basePF!: number;

  constructor(private dataService: DataService) {
  }

  drawBranch(map: L.Map, data: Pantagruel): void {

    this._basePF = this._getBasePf(this.dataService.MIN_PF, this.dataService.MAX_PF)
    Object.keys(data.branch).forEach(b => {
      const pointA = new L.LatLng(data.branch[b].f_coord[0], data.branch[b].f_coord[1]);
      const pointB = new L.LatLng(data.branch[b].t_coord[0], data.branch[b].t_coord[1]);
      const pointList = [pointA, pointB];

      // Style of branch
      let branch = new L.Polyline(pointList, {
          weight: this._getWidth(data.branch[b].rate_a),
          opacity: 1,
          color: this._getColorOfBranch(data.branch[b], data.branch[b].loadInjected),
        }
      );
      branch.bindPopup(() => this._createPopupWithTab(data.branch[b]));
      map.addLayer(branch)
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

  drawTransformer(map: L.Map, data: Pantagruel): void {
    Object.keys(data.branch).forEach(b => {

      if (data.branch[b].transformer){
        if (data.branch[b].f_coord[0]!=data.branch[b].t_coord[0] || data.branch[b].f_coord[1]!=data.branch[b].t_coord[1]){
          console.warn("The transformer on branch " +data.branch[b].index+ " has 2 coordinates different")
        }
        const svgHtml = this._transformer(data.branch[b], data.branch[b].loadInjected);
        const svgIcon = L.divIcon({
          html: svgHtml,
          className: 'svg-icon',
          popupAnchor: [0, 0],
        });
        let branchIcon = L.marker([data.branch[b].f_coord[0], data.branch[b].f_coord[1]], {
          icon: svgIcon,
        });

        branchIcon.bindPopup(() => this._createPopupWithTab(data.branch[b]));
        map.addLayer(branchIcon)
      } else {
        if (data.branch[b].f_coord[0]==data.branch[b].t_coord[0] && data.branch[b].f_coord[1]==data.branch[b].t_coord[1]){
          console.warn("The branch "+ data.branch[b].index + " cannot be display. The from coordinates are the same as the to coordinates")
        }
      }

    })
  }

  private _transformer(branch: Branch, loadOfBranche: number) {
    const color = this._getColorOfBranch(branch, loadOfBranche);
    return (
      `<svg viewBox="0 0 30 50" xmlns="http://www.w3.org/2000/svg">
        <ellipse style="stroke: ` + color + `; stroke-width: 3px; fill: ` + color + `; fill-opacity: 0.3" cx="10" cy="20" rx="10" ry="10"></ellipse>
        <rect x="10" y="0" width="3" height="10" style="fill: ` + color + `;"></rect>
        <ellipse style="stroke: ` + color + `; stroke-width: 3px; fill: ` + color + `; fill-opacity: 0.3" cx="10" cy="30" rx="10" ry="10"></ellipse>
        <rect x="10" y="40" width="3" height="10" style="fill: ` + color + `;" ></rect>
    </svg>`
    );
  }

  private _getBasePf(min: number, max: number) {
    return max - min
  }

  private _getColorOfBranch(branch: Branch, loadOfBranche: number) {
    // Inactive branches
    if (branch.br_status == 0) {
      console.warn("Inactive branch: " + branch.index)
      return INACTIVE_COLOR
    }

    const percentage = loadOfBranche / this.dataService.MAX_PF * 100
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
