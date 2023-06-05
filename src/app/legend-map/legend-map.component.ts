import { Component } from '@angular/core';
import {MatSlideToggleModule} from "@angular/material/slide-toggle";
import {NgIf} from "@angular/common";
import {DataService} from "../services/data.service";
import {MatIconModule} from "@angular/material/icon";
import {MatButtonModule} from "@angular/material/button";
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


  constructor(public dataService: DataService, public mapService: MapService) {
  }

  /**
   * Apply display options
   */
  apply(){
    this.mapService.clearMap()
    this.mapService.drawOnMap(this.mapService.defaultOptions)
  }

  /**
   * Save display options in local storage
   */
  saveOption(){
    localStorage.setItem('Display options', JSON.stringify(this.mapService.defaultOptions));
  }
}
