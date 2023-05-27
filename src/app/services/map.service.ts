import {Injectable} from "@angular/core";
import * as L from "leaflet";
import {MarkerService} from "./marker.service";
import {LineService} from "./line.service";
import {Pantagruel} from "../models/pantagruel";
import {PANTAGRUEL_API_DEFAULT_PATH, PANTAGRUEL_LOCAL_PATH} from "./global";
import {DataService} from "./data.service";

@Injectable({
  providedIn: 'root',
})
export class MapService {
  private _map! : L.Map;

  constructor(private _dataService: DataService,
              private _markerService: MarkerService,
              private _shapeService: LineService,) {}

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

  public initData() {
    this._dataService.getJSON(PANTAGRUEL_API_DEFAULT_PATH).subscribe({
      next: (data) => {
        console.log('Work with API data!')
        this.drawOnMap(
          data
        )
      },
      error: (error) => {
        console.warn(
          'There was an error with API, work with local data! ',
          error
        )
        console.warn("If you work on the same local machine, don't forget to enable CORS")
        this._dataService.getJSON(PANTAGRUEL_LOCAL_PATH).subscribe((data) => {
          this.drawOnMap(data)
        })
      },
    })
  }

  public askData(datetime: JSON){
    this._dataService.postDateTime(datetime).subscribe({
      next: (data) => {
        console.log('Work with edited API data (datetime changed) !')
        this.drawOnMap(
          data
        )
      },
      error: (error) => {
        console.warn(
          'There was an error with POST request',
          error
        )
        this.initData();
      },
    })
  }

  public drawOnMap(data: Pantagruel): void {
    this._shapeService.drawBranch(this._map, data);
    this._markerService.drawLoad(this._map, data)
    this._markerService.drawGen(this._map, data)
    this._markerService.drawBus(this._map, data)
  }
}
