import { Injectable } from '@angular/core';
import {Branch} from "../models/branch.model";

@Injectable({
  providedIn: 'root'
})
export class PopupService {

  constructor() { }

  makeBusPopup(data: any): string {
    return `<div><b>BUS ${ data.index }</b></div>` +
      `<div>name: ${ data.name }</div>` +
      `<div>bus_type: ${ data.bus_type }</div>` +
      `<div>status: ${ data.status }</div>` +
      `<div>vmax: ${ data.vmax }</div>` +
      `<div>country: ${ data.country }</div>` +
      `<div>load_prop: ${ data.load_prop }</div>` +
      `<div>vmin: ${ data.vmin }</div>` +
      `<div>va: ${ data.va }</div>`+
      `<div>population: ${ data.population }</div>`+
      `<div>vm: ${ data.vm }</div>`+
      `<div>base_kv: ${ data.base_kv }</div>`
  }

  makeGenPopup(bus: any, gen: any): string {
    let busPopup = this.makeBusPopup(bus);
    return ` `+
      busPopup + `` +
      `<div><b>GEN ${ gen.index }</b></div>` +
      `<div>status: ${ gen.gen_status }</div>` +
      `<div>mbase: ${ gen.mbase }</div>` +
      `<div>pg: ${ gen.pg }</div>` +
      `<div>pmax: ${ gen.pmax }</div>` +
      `<div>pmin: ${ gen.pmin }</div>` +
      `<div>type: ${ gen.type }</div>`
  }

  makeLoadPopup(bus: any, load: any): string {
    let busPopup = this.makeBusPopup(bus);
    return  ` `+
      busPopup + `` +
      `<div><b>LOAD ${ load.index }</b></div>` +
      `<div>status: ${ load.status }</div>` +
      `<div>qd: ${ load.qd }</div>` +
      `<div>pd: ${ load.pd }</div>`
  }

  drawBranchPopup(branch: Branch):string{
    return `<table>
      <tr>
      <th>Branch index</th>
      <th>${ branch.index }</th>
      </tr>
      <tr>
        <th>Load injected</th>
        <td>${ branch.loadInjected }</td>
      </tr>
      <tr>
        <th>Total power</th>
        <td>${ branch.totalPowerMW } MW</td>
      </tr>
      <tr>
        <th>Losses</th>
        <td>${ branch.losses }</td>
      </tr>
    </table>`
  }

  makeBranchPopup(data: any): string {
    return `<div><b>BRANCH ${ data.index }</b></div>` +
      `<div>br_r: ${ data.br_r }</div>` +
      `<div>rate_a: ${ data.rate_a }</div>`+
      `<div>pt: ${ data.pt }</div>`+
      `<div>br_x: ${ data.br_x }</div>`+
      `<div>angmin: ${ data.angmin }</div>`+
      `<div>angmax: ${ data.angmax }</div>`+
      `<div>transformer: ${ data.transformer }</div>`+
      `<div>qt: ${ data.qt }</div>`+
      `<div>tap: ${ data.tap }</div>`+
      `<div>pf: ${ data.pf }</div>`
  }

}
