import {Bus} from "./bus.model";

export class Gen {

  constructor(public gen_bus: number,
              public gen_status: number,
              public index: number,
              public mbase: number,
              public pg: number,
              public pmax: number,
              public pmin: number,
              public type: string,
              public bus?: Bus) {

  }
}
