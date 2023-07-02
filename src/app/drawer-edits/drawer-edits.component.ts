import { Component } from '@angular/core';
import {MatSlideToggleModule} from "@angular/material/slide-toggle";
import {NgIf} from "@angular/common";
import {MatIconModule} from "@angular/material/icon";
import {MatButtonModule} from "@angular/material/button";
import {MapService} from "../services/map.service";
import {MatToolbarModule} from "@angular/material/toolbar";
import {ContainerService} from "../services/container.service";

@Component({
  selector: 'app-drawer-edits',
  templateUrl: './drawer-edits.component.html',
  styleUrls: ['./drawer-edits.component.scss'],
  standalone: true,
  imports: [
    MatSlideToggleModule,
    NgIf,
    MatIconModule, MatButtonModule, MatToolbarModule
  ]
})
export class DrawerEditsComponent {


  constructor(public containerService: ContainerService, private _mapService: MapService) {
  }

  public pd_dc_pf(){
    this._mapService.askDataPF(this._mapService.pantagruelData);
    this.containerService.mapService.map.closePopup()
  }

}
