import {Injectable} from "@angular/core";
import * as L from "leaflet";
import {BusService} from "./bus.service";
import {BranchService} from "./branch.service";
import {Pantagruel} from "../models/pantagruel";
import {PANTAGRUEL_API_DEFAULT_PATH, PANTAGRUEL_LOCAL_PATH} from "../global";
import {DataService} from "./data.service";
import {BehaviorSubject} from "rxjs";

@Injectable({
  providedIn: 'root',
})
export class MapService {
  private _map!: L.Map;
  public pantagruelData!: Pantagruel;
  public isDataLoading$: BehaviorSubject<boolean> = new BehaviorSubject(true);

  constructor(private _dataService: DataService,
              private _markerService: BusService,
              private _shapeService: BranchService,) {
  }

  public initMap(): void {
    this._map = L.map('map', {
      center: [48, 10],
      zoom: 6,
      minZoom: 4,
      maxZoom: 11
    });
    const TILES = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution:
          '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }
    );
    TILES.addTo(this._map);
  }

  public getDefaultData() {
    this.isDataLoading$.next(true)
    this._dataService.getJSON(PANTAGRUEL_API_DEFAULT_PATH).subscribe({
      next: (data) => {
        this.pantagruelData = data
        console.log('Work with API data from '+data.date.year+'/'+data.date.month+'/'+data.date.day+' '+data.date.hour+':00')
        this.drawOnMap()
        this.isDataLoading$.next(false)
      },
      error: (error) => {
        console.warn(
          'There was an error with API, work with local data! ',
          error
        )
        this._dataService.getJSON(PANTAGRUEL_LOCAL_PATH).subscribe((data) => {
          this.pantagruelData = data
          console.log('Work with local data from '+data.date.year+'/'+data.date.month+'/'+data.date.day+' '+data.date.hour+':00')
          this.drawOnMap()
          this.isDataLoading$.next(false)
        })
      },
    })
  }

  public askData(url: string, dataUpdated: Pantagruel) {
    this._dataService.postAPI(url, dataUpdated).subscribe({
      next: (data) => {
        this.pantagruelData = data
        console.log('Work with POST API data from '+data.date.year+'/'+data.date.month+'/'+data.date.day+' '+data.date.hour+':00')
        this.drawOnMap()
        this.isDataLoading$.next(false)
      },
      error: (error) => {
        console.warn(
          'There was an error with POST request',
          error
        )
        this.getDefaultData();
      },
    })
  }

  public prepareData(){
    //TODO: why lat long reverse ? [1][0]

    Object.keys(this.pantagruelData.branch).forEach(br => {
      this.pantagruelData.branch[br].loadInjected = Math.round(((Math.abs(this.pantagruelData.branch[br].pf) / this.pantagruelData.branch[br].rate_a) + Number.EPSILON) * 100) / 100
      this.pantagruelData.branch[br].totalPowerMW = Math.round(((Math.abs(this.pantagruelData.branch[br].pf) * this.pantagruelData.baseMVA) + Number.EPSILON) * 100) / 100
      this.pantagruelData.branch[br].losses = Math.round((Math.abs(this.pantagruelData.branch[br].pf) - Math.abs(this.pantagruelData.branch[br].pt) + Number.EPSILON) * 100) / 100
      this.pantagruelData.branch[br].f_coord =  [this.pantagruelData.bus[this.pantagruelData.branch[br].f_bus].coord[1],this.pantagruelData.bus[this.pantagruelData.branch[br].f_bus].coord[0]]
      this.pantagruelData.branch[br].t_coord =  [this.pantagruelData.bus[this.pantagruelData.branch[br].t_bus].coord[1],this.pantagruelData.bus[this.pantagruelData.branch[br].t_bus].coord[0]]
      // assign a branch transformer to a bus
      if (this.pantagruelData.branch[br].transformer){
        Object.keys(this.pantagruelData.bus).forEach((bu) => {
          if (this.pantagruelData.bus[bu].index == this.pantagruelData.branch[br].t_bus || this.pantagruelData.bus[bu].index == this.pantagruelData.branch[br].f_bus){
            this.pantagruelData.bus[bu].transformer = this.pantagruelData.branch[br]
            return
          }
        })
      }
    })

    Object.keys(this.pantagruelData.gen).forEach((g) => {
      this.pantagruelData.gen[g].coord = [this.pantagruelData.bus[this.pantagruelData.gen[g].gen_bus].coord[1],this.pantagruelData.bus[this.pantagruelData.gen[g].gen_bus].coord[0]];
    })

    Object.keys(this.pantagruelData.load).forEach((l) => {
      this.pantagruelData.load[l].coord = [this.pantagruelData.bus[this.pantagruelData.load[l].load_bus].coord[1], this.pantagruelData.bus[this.pantagruelData.load[l].load_bus].coord[0]];
      this.pantagruelData.load[l].pop = this.pantagruelData.bus[this.pantagruelData.load[l].load_bus].population
    })

    }

  public drawOnMap(): void {
    this.prepareData();
    this._dataService.setConstOfDataSet(this.pantagruelData);
    this._shapeService.drawBranch(this._map, this.pantagruelData)
    this._shapeService.drawTransformer(this._map, this.pantagruelData)
    this._markerService.drawLoad(this._map, this.pantagruelData)
    this._markerService.drawGen(this._map, this.pantagruelData)
    this._markerService.drawBus(this._map, this.pantagruelData)
  }
}
