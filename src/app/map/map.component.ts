import { AfterViewInit, Component } from '@angular/core';
import {MatIconModule} from "@angular/material/icon";
import {MapService} from "../services/map.service";

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
  standalone: true,
  imports: [
    MatIconModule
  ]
})
export class MapComponent implements AfterViewInit {

  constructor(private _mapService: MapService) {}

  ngAfterViewInit(): void {
    this._mapService.initMap();
    this._mapService.getDefaultData()
  }
}
