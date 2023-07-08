import { NgIf } from '@angular/common'
import { Component } from '@angular/core'
import { MatButtonModule } from '@angular/material/button'
import { MatIconModule } from '@angular/material/icon'
import { MatSlideToggleModule } from '@angular/material/slide-toggle'
import { MatToolbarModule } from '@angular/material/toolbar'
import { MapOptions } from '../../core/models/options.model'
import { DataService } from '../../core/services/data.service'
import { MapService } from '../../core/services/map.service'
import {DEFAULT_OPTIONS} from "../../core/core.const";

/**
 * Side panel contents legend and display options
 */
@Component({
  selector: 'app-sidenav-options',
  templateUrl: './sidenav-options.component.html',
  styleUrls: ['./sidenav-options.component.scss'],
  standalone: true,
  imports: [MatSlideToggleModule, NgIf, MatIconModule, MatButtonModule, MatToolbarModule],
})
export class SidenavOptionsComponent {
  constructor(public dataService: DataService, public mapService: MapService) {}

  /**
   * Apply display options
   */
  apply(options: MapOptions) {
    this.mapService.clearMap()
    this.mapService.drawOnMap(options)
  }

  /**
   * Save display options in local storage
   */
  saveOptions() {
    this.mapService.userOptions = this.mapService.selectedOptions
    this.mapService.userOptions.zoom = this.mapService.map.getZoom()
    this.mapService.userOptions.center = this.mapService.map.getCenter()
    localStorage.setItem('Display options', JSON.stringify(this.mapService.userOptions))
    this.apply(this.mapService.userOptions)
    //Check
    let optionLs = localStorage.getItem('Display options')
    if (optionLs == JSON.stringify(this.mapService.userOptions)) {
      this.mapService.showSnackbar('Options saved')
    } else {
      this.mapService.showSnackbar('Options failed to be saved')
    }
  }

  /**
   * Reset display to europe with colored lines and bus
   */
  defaultOptions() {
    this.mapService.selectedOptions = Object.assign({}, DEFAULT_OPTIONS)
    this.apply(this.mapService.selectedOptions)
    this.mapService.map.flyTo(
      DEFAULT_OPTIONS.center,
      DEFAULT_OPTIONS.zoom,
    )
  }

  /**
   * Reset display to last saved made by user
   */
  reloadOptions() {
    this.mapService.selectedOptions = Object.assign({}, this.mapService.userOptions)
    this.apply(this.mapService.userOptions)
    this.mapService.map.flyTo(this.mapService.userOptions.center, this.mapService.userOptions.zoom)
  }
}
