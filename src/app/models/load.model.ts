import {Bus} from "./bus.model";

export class Load {

  constructor(
              public status: number,
              public load_bus: number,
              public qd: number,
              public index: number,
              public pd: number,
              public consumeMW?: number,
              public bus?: Bus) {

  }
}
