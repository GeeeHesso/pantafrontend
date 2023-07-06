import { AfterViewInit, Component } from '@angular/core'
import { MatIconModule } from '@angular/material/icon'
import { MapService } from '../core/services/map.service'
import {PANTAGRUEL_API_DEFAULT_PATH} from "../core/core.const";

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
  standalone: true,
  imports: [MatIconModule],
})
export class MapComponent implements AfterViewInit {
  constructor(private _mapService: MapService) {}

  ngAfterViewInit(): void {
    this._mapService.initMap()
    this._mapService.getDefaultData(PANTAGRUEL_API_DEFAULT_PATH)
  }
}
