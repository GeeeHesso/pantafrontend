import {LatLng} from "leaflet";

export class DrawOptions {

  constructor(public showGen: boolean,
              public showGenIcon: boolean,
              public showGenSize: boolean,
              public showGenColor: boolean,
              public showBranch: boolean,
              public showBranchColor: boolean,
              public showBranchWidth: boolean,
              public showTransformer: boolean,
              public showTransColor: boolean,
              public showLoad: boolean,
              public showLoadSize: boolean,
              public zoom: number,
              public center: LatLng) {

  }
}
