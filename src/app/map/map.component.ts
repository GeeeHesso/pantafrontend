import {Component, AfterViewInit} from '@angular/core';
import * as L from 'leaflet';
import { MarkerService } from '../services/marker.service';
import { ShapeService } from '../services/shape.service';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {PopupService} from "../services/popup.service";

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
  providers: [
    MarkerService,
    PopupService,
    ShapeService
  ],
})
export class MapComponent implements AfterViewInit {
  private _map! : L.Map;
  private _pantagruel = '/assets/data/pantagruel.json';
  private _pantagruelAPI = 'http://127.0.0.1:8080/networks/pantagruel';

  constructor(
    private markerService: MarkerService,
    private shapeService: ShapeService,
    private http: HttpClient,
  ) {
  }

  ngAfterViewInit(): void {
    this.initMap();
    this.initData();
  }

  private _getJSON(): Observable<any> {
    return this.http.get(this._pantagruel);
  }

  private _getAPI(): Observable<any> {
    return this.http.get<any>(this._pantagruelAPI);
  }


  private initMap(): void {
    this._map = L.map('map', {
      center: [48, 16],
      zoom: 5,
      minZoom: 4,
      maxZoom: 11
    });
    const tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    });
    tiles.addTo(this._map);
  }

   private initData(): any {
     this._getAPI().subscribe({
       next: data => {
         console.log('Work with API data!');
         this._drawOnMap(data, this._getMaxPopulation(data.bus) );
       },
       error: error => {
         console.error('There was an error with API, work with local data!', error);
         this._getJSON().subscribe(data => {
           this._drawOnMap(data, this._getMaxPopulation(data.bus));
         })
       }
     })
   }

  private _getMaxPopulation(bus: any) {
    let max: number = 0;
    Object.keys(bus).forEach(b => {
      if (max < bus[b].population)
      {
        max = bus[b].population;
      }
    })
    return max;
  }

  private _drawOnMap(data: any, maxPopulation: number): void {
    this.shapeService.drawBranch(this._map, data)
    //this.markerService.drawBus(this._map, data, maxPopulation)
    //this.markerService.drawLoad(this._map, data, maxPopulation)
    //this.markerService.drawGen(this._map, data, maxPopulation)
  }

}


