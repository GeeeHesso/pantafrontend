import {Gen} from "./gen.model";
import {Load} from "./load.model";

export class Bus {

  constructor(public coord: number[],
              public name: string,
              public bus_type: number,
              public status: number,
              public vmax: number,
              public country: string,
              public load_prop: number,
              public vmin: number,
              public index: number,
              public va: number,
              public population: number,
              public vm: number,
              public base_kv: number,
              public gens?: Array<Gen>,
              public loads?: Array<Load>
  ) {

  }
}
