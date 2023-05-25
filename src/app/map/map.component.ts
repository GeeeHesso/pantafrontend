import { HttpClient } from '@angular/common/http';
import { AfterViewInit, Component } from '@angular/core';
import * as L from 'leaflet';
import { Observable } from 'rxjs';
import { Branch } from '../models/branch.model';
import { Bus } from '../models/bus.model';
import { Gen } from '../models/gen.model';
import { Pantagruel } from '../models/pantagruel';
import { containerService } from '../services/container.service';
import { MarkerService } from '../services/marker.service';
import { PopupService } from '../services/popup.service';
import { ShapeService } from '../services/shape.service';

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
  standalone: true,
  providers: [MarkerService, PopupService, ShapeService],
})
export class MapComponent implements AfterViewInit {
  private _map! : L.Map;
  private _pantagruel = '/assets/data/pantagruel.json'
  private _pantagruelAPI = 'http://127.0.0.1:8080/networks/pantagruel'
  public pantagruelData! : Pantagruel

  constructor(
    private markerService: MarkerService,
    private shapeService: ShapeService,
    private http: HttpClient,
    private _containerService: containerService
  ) {}

  ngAfterViewInit(): void {
    this._initMap();
    this.pantagruelData = this._initData()
  }

  private _initMap(): void {
    this._map = L.map('map', {
      center: [48, 16],
      zoom: 5,
      minZoom: 4,
      maxZoom: 11
    });
    const tiles = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution:
          '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }
    );
    tiles.addTo(this._map);
  }

  private _initData(): any {
    this._getAPI().subscribe({
      next: (data) => {
        console.log('Work with API data!')
        this._drawOnMap(
          data,
          this._getMaxPopulation(data.bus),
          this._getMaxProduction(data.gen)
        )
        return data
      },
      error: (error) => {
        console.log(
          'There was an error with API, work with local data!',
          error
        )
        this._getJSON().subscribe((data) => {
          this._drawOnMap(
            data,
            this._getMaxPopulation(data.bus),
            this._getMaxProduction(data.gen)
          )
          return data
        })
      },
    })
  }

  private _drawOnMap(
    data: any,
    maxPopulation: number,
    maxProduction: number
  ): void {
    this.shapeService.drawBranch(
      this._map,
      data,
      this._getMinPf(data.branch),
      this._getMaxPf(data.branch)
    );
    this.markerService.drawLoad(this._map, data, maxPopulation)
    this.markerService.drawGen(this._map, data, maxProduction)
    this.markerService.drawBus(this._map, data)
  }

  private _getMaxPopulation(buses: {[key: string]: Bus }) {
    let max: number = 0;
    Object.keys(buses).forEach((b) => {
      if (max < buses[b].population) {
        max = buses[b].population
      }
    })
    return max;
  }

  private _getMaxProduction(gens: { [key: string]: Gen }) {
    let max: number = 0;
    Object.keys(gens).forEach((b) => {
      if (max < gens[b].pmax) {
        max = gens[b].pmax;
        //console.log("new max: " + max)
      }
    })
    return max;
  }

  private _getJSON(): Observable<any> {
    return this.http.get(this._pantagruel)
  }

  private _getAPI(): Observable<any> {
    return this.http.get<any>(this._pantagruelAPI)
  }

  private _getMaxPf(branches: { [key: string]: Branch }) {
    let max: number = 0;
    Object.keys(branches).forEach((b) => {
      if (max < Math.abs(branches[b].pf) / branches[b].rate_a) {
        max = Math.abs(branches[b].pf) / branches[b].rate_a
        //console.log("new max " + max)
      }
    })
    return max;
  }

  private _getMinPf(branches: {[key: string]: Branch }) {
    let min: number = 17;
    Object.keys(branches).forEach((b) => {
      if (min > Math.abs(branches[b].pf) / branches[b].rate_a) {
        min = Math.abs(branches[b].pf / branches[b].rate_a);
        //console.log("new min " + min)
      }
    })
    return min
  }
}
