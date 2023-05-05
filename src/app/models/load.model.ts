import {Bus} from "./bus.model";

export class Load {

  constructor(public index: number,
              public load_bus: number,
              public pd: number,
              public qd: number,
              public status: number,
              public bus?: Bus) {

  }
}
