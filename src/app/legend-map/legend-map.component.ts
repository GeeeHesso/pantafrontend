import { Component } from '@angular/core';
import {MatSlideToggleModule} from "@angular/material/slide-toggle";
import {NgIf} from "@angular/common";
import {DataService} from "../services/data.service";
import {MatIconModule} from "@angular/material/icon";
import {MatButtonModule} from "@angular/material/button";
import {DrawOptions} from "../models/drawOptions.model";
import {MapService} from "../services/map.service";
@Component({
  selector: 'app-legend-map',
  templateUrl: './legend-map.component.html',
  styleUrls: ['./legend-map.component.scss'],
  standalone: true,
  imports: [
    MatSlideToggleModule,
    NgIf,
    MatIconModule, MatButtonModule
  ]
})
export class LegendMapComponent {

  constructor(public dataService: DataService, private _mapService: MapService) {}

  public options: DrawOptions = new DrawOptions(false,true, true, true,true,true, false, false, true, false, false)

  apply(){
    this._mapService.clearMap()
    this._mapService.drawOnMap(this.options)
  }
}
