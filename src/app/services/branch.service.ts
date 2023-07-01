import {Injectable} from '@angular/core';
import * as L from "leaflet";
import 'leaflet-polylinedecorator';
import {DEFAULT_COLOR_BRANCH, DEFAULT_WIDTH_BRANCH, INACTIVE_COLOR} from "../global";
import {Branch} from "../models/branch.model";
import {NgElement, WithProperties} from "@angular/elements";
import {BranchinfoComponent} from "../branchinfo/branchinfo.component";
import {Pantagruel} from "../models/pantagruel";
// @ts-ignore
import {antPath} from "leaflet-ant-path";

@Injectable({
  providedIn: 'root'
})
export class BranchService {

  constructor() {
  }

  /**
   * Draw each branches/lines on the map
   * @param map
   * @param data Pantagruel reprocessed data
   * @param showColor boolean to show color of branch (actual load)
   * @param showWidth boolean to show proportional width (thermal rate)
   */
  drawBranch(map: L.Map, data: Pantagruel, showColor: boolean, showWidth: boolean){
    let branches = L.layerGroup();
    Object.keys(data.branch).forEach(b => {

      const pointA = new L.LatLng(data.branch[b].f_coord[0], data.branch[b].f_coord[1]);
      const pointB = new L.LatLng(data.branch[b].t_coord[0], data.branch[b].t_coord[1]);
      const pointList = [pointA, pointB];

      const weight = showWidth ? this._getWidth(data.branch[b].rate_a) : DEFAULT_WIDTH_BRANCH
      const color = showColor ? this._getColorOfBranch(data.branch[b]) : DEFAULT_COLOR_BRANCH

      // Style of branch
      let branch;
      if (data.branch[b].loadInjected > 100){
        branch = antPath(pointList, {
          "delay": 400,
          "dashArray": [
            10,
            20
          ],
          "weight": weight,
          "color": "#FF0004",
          "pulseColor": color,
          "paused": false,
          "reverse": false,
          "hardwareAccelerated": true
        })
      } else {
        branch = new L.Polyline(pointList, {
            weight: weight,
            color: color
          }
        )
      }
      branches.addLayer(branch)

      /*// @ts-ignore
      var arrowHead = L.polylineDecorator(branch, {
        patterns: [
          // @ts-ignore
          {offset: '50%', repeat: 0, symbol: L.Symbol.arrowHead({pixelSize: weight*2, polygon: false, pathOptions:
                {stroke: true, color: color}})}
        ]})*/

      branch.bindPopup(() => this._createPopupWithTab(data.branch[b]));
      //arrowHead.bindPopup(() => this._createPopupWithTab(data.branch[b]));
      branch.on('click', function(e:any){
        const latlng = map.mouseEventToLatLng(e.originalEvent);
        map.panTo(latlng);
      });
      branches.addLayer(branch)
    })
    map.addLayer(branches)
  }

  /**
   * Popup with branch information construction
   * @param branch
   * @private
   */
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

  /**
   * Draw each transformer with SVG object on the map
   * @param map
   * @param data Pantagruel reprocessed data
   * @param showColor boolean to construct with color (actual load)
   */
  drawTransformer(map: L.Map, data: Pantagruel, showColor: boolean) {
    map.createPane("transfoMarker")

    Object.keys(data.branch).forEach(b => {
      if (data.branch[b].transformer) {
        if (data.branch[b].f_coord[0] != data.branch[b].t_coord[0] || data.branch[b].f_coord[1] != data.branch[b].t_coord[1]) {
          console.warn("The transformer on branch " + data.branch[b].index + " has 2 coordinates different")
        }

        if (data.branch[b].index == 8335){
          data.branch[b].loadInjected = 150
        }
        const color = showColor ? this._getColorOfBranch(data.branch[b]) : DEFAULT_COLOR_BRANCH
        const strokeColor = showColor ? (data.branch[b].loadInjected>100 ? '#ff0000' : '#000000') : '#000000'

        const svgHtml = this._transformer(color, strokeColor);
        const svgIcon = L.divIcon({
          html: svgHtml,
          className: 'svg-icon',
          iconAnchor: [6, 13.75],
          popupAnchor: [0, 0],
        });
        map.getPane("transfoMarker")!.style.zIndex = String(400 + data.branch[b].loadInjected)
        let branchIcon = L.marker([data.branch[b].f_coord[0], data.branch[b].f_coord[1]], {
          icon: svgIcon,
          pane: "transfoMarker"
        });

        map.addLayer(branchIcon)
      } else {
        if (data.branch[b].f_coord[0] == data.branch[b].t_coord[0] && data.branch[b].f_coord[1] == data.branch[b].t_coord[1]) {
          console.warn("The branch " + data.branch[b].index + " cannot be display. The from coordinates are the same as the to coordinates")
        }
      }
    })
  }

  /**
   * Transformer SVG object
   * @param color inside the circle
   * @param colorStroke of the line and circle
   * @private
   */
  private _transformer(color: string, colorStroke: string) {
    return (
      `<svg viewBox="0 0 22 50" xmlns="http://www.w3.org/2000/svg">
        <rect x="10" y="0" width="2" height="10" style="fill:`+colorStroke+`; stroke:`+colorStroke+`;"></rect>
        <ellipse cx="11" cy="20" rx="10" ry="10" style="stroke:`+colorStroke+`; stroke-width: 2px; fill:`+color+`; fill-opacity: 0.5" ></ellipse>
        <ellipse cx="11" cy="30" rx="10" ry="10" style="stroke:`+colorStroke+`; stroke-width: 2px; fill:`+color+ `; fill-opacity: 0.5" ></ellipse>
        <rect x="10" y="40" width="2" height="10" style="fill:`+colorStroke+`;" ></rect>
    </svg>`
    );
  }

  /**
   * Definition of the color of the branch/transformer
   * @param branch use to know if the object is inactive and the %
   * @private
   */
  private _getColorOfBranch(branch: Branch) {
    // Inactive branches
    if (branch.br_status == 0) {
      console.warn("Inactive branch: " + branch.index)
      return INACTIVE_COLOR
    }

    const percentage = branch.loadInjected
    let r = 255;
    let g = 255;
    let b = 255;

    if (percentage > 100){
      return this._rgbToHex(100, 0, 0)
    }
    // if 50% --> green
    else if (percentage == 50) {
      r = 0;
      b = 0;
    }
    // if < 50 % --> blue to cyan
    if (percentage < 50) {
      r = 0;
      // if < 25 --> blue
      if (percentage < 25) {
        g = percentage / 25 * 255
      }
      // if 25 < X < 50 --> cyan
      else {
        b = 255 - ((percentage - 25) / 25 * 255)
      }
    }
    // if > 50 % --> yellow to red
    else {
      b = 0;
      // if 50 < X < 75 --> yellow
      if (percentage < 75) {
        r = (percentage - 50) / 25 * 255
      }
      // if > 75 --> red
      else {
        g = 255 - ((percentage - 75) / 25 * 255)
      }
    }
    return this._rgbToHex(Math.round(r), Math.round(g), Math.round(b))
  }

  /**
   * Transform r, g, b value to hexadecimal color
   * @param r red value on 255
   * @param g green value on 255
   * @param b blue value on 255
   */
  private _rgbToHex(r: number, g: number, b: number) {
    return "#" + this._componentToHex(r) + this._componentToHex(g) + this._componentToHex(b)
  }

  /**
   * Transform a color value to hexadecimal
   * @param c : color value on 255
   * @private
   */
  private _componentToHex(c: number) {
    let hex = c.toString(16)
    return hex.length == 1 ? "0" + hex : hex
  }

  /**
   * Define the width of a branch/line
   * @param rate_a
   * @private
   */
  private _getWidth(rate_a: number): number {
    let width = rate_a / 4; // increase difference
    if (width < 3) { // set a min
      width = 3;
    }
    if (width > 7) { // set a max
      width = 7;
    }
    return width; // increase global size
  }
}
