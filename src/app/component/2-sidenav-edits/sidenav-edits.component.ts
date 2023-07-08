import { NgIf } from '@angular/common'
import { Component } from '@angular/core'
import { MatButtonModule } from '@angular/material/button'
import { MatIconModule } from '@angular/material/icon'
import { MatSlideToggleModule } from '@angular/material/slide-toggle'
import { MatToolbarModule } from '@angular/material/toolbar'
import { EditsService } from "../../core/services/edits.service";

/**
 * Side panel contents element for edition mode
 */
@Component({
  selector: 'app-sidenav-edits',
  templateUrl: './sidenav-edits.component.html',
  styleUrls: ['./sidenav-edits.component.scss'],
  standalone: true,
  imports: [MatSlideToggleModule, NgIf, MatIconModule, MatButtonModule, MatToolbarModule],
})
export class SidenavEditsComponent {
  constructor(public editsService: EditsService) {}

  public pd_dc_pf() {
    this.editsService.mapService.askDataPF()
    this.editsService.mapService.map.closePopup()
  }
}
