import { NgIf } from '@angular/common'
import { Component } from '@angular/core'
import { MatButtonModule } from '@angular/material/button'
import { MatIconModule } from '@angular/material/icon'
import { MatSlideToggleModule } from '@angular/material/slide-toggle'
import { MatToolbarModule } from '@angular/material/toolbar'
import { ContainerService } from '../core/services/container.service'

@Component({
  selector: 'app-drawer-edits',
  templateUrl: './drawer-edits.component.html',
  styleUrls: ['./drawer-edits.component.scss'],
  standalone: true,
  imports: [MatSlideToggleModule, NgIf, MatIconModule, MatButtonModule, MatToolbarModule],
})
export class DrawerEditsComponent {
  constructor(public containerService: ContainerService) {}

  public pd_dc_pf() {
    this.containerService.mapService.askDataPF()
    this.containerService.mapService.map.closePopup()
  }
}
