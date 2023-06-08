import { Component } from '@angular/core';
import {MatSlideToggleModule} from "@angular/material/slide-toggle";
import {NgIf} from "@angular/common";
import {DataService} from "../services/data.service";
import {MatIconModule} from "@angular/material/icon";
import {MatButtonModule} from "@angular/material/button";
import {MapService} from "../services/map.service";
import {MatToolbarModule} from "@angular/material/toolbar";
import {DrawOptions} from "../models/options.model";
import {LatLng} from "leaflet";
@Component({
  selector: 'app-legend-map',
  templateUrl: './legend-map.component.html',
  styleUrls: ['./legend-map.component.scss'],
  standalone: true,
  imports: [
    MatSlideToggleModule,
    NgIf,
    MatIconModule, MatButtonModule, MatToolbarModule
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
    this.mapService.drawOnMap(this.mapService.selectedOptions)
  }

  /**
   * Save display options in local storage
   */
  saveOptions(){
    this.mapService.selectedOptions.zoom = this.mapService.map.getZoom()
    this.mapService.selectedOptions.center = this.mapService.map.getCenter()
    localStorage.setItem('Display options', JSON.stringify(this.mapService.selectedOptions))
    let optionLs = localStorage.getItem('Display options');
    if (optionLs == JSON.stringify(this.mapService.selectedOptions)){
      this.mapService.showSnackbar("Options saved")
    } else {
      this.mapService.showSnackbar("Options failed to be saved")
    }
    this.apply()
  }

  /**
   * Reset display to europe with colored lines and bus
   */
  resetOptions(){
    this.mapService.clearMap()
    this.mapService.map.setZoom(this.mapService.defaultOptions.zoom)
    this.mapService.map.panTo(this.mapService.defaultOptions.center);
    this.mapService.selectedOptions = new DrawOptions(false,true, true, true,true,true, false, false, true, false, false, 6, new LatLng(48,10))
    this.mapService.drawOnMap(this.mapService.defaultOptions)
  }
}
