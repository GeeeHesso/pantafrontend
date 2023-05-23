import {Component} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {NgIf} from '@angular/common';
import {MatSidenavModule} from '@angular/material/sidenav';
import {MapComponent} from "../map/map.component";
import {BusinfoComponent} from "../businfo/businfo.component";

@Component({
  selector: 'app-container',
  templateUrl: './container.component.html',
  styleUrls: ['./container.component.scss'],
  standalone: true,
  imports: [MatSidenavModule, NgIf, MatButtonModule, MapComponent, BusinfoComponent],
})
export class ContainerComponent {
  currentBus = {
    "coord": [
      0.0,
      0.0
    ],
    "name": "Bus Name",
    "bus_type": -1,
    "status": -1,
    "vmax": 0,
    "country": "XX",
    "load_prop": 0.0,
    "vmin": 0.0,
    "index": 0,
    "va": 0.0,
    "population": 1000.0,
    "vm": 0,
    "base_kv": 1
  }
}
