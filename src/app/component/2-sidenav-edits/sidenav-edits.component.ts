import { NgIf } from '@angular/common'
import {Component, Inject} from '@angular/core'
import { MatButtonModule } from '@angular/material/button'
import { MatIconModule } from '@angular/material/icon'
import { MatSlideToggleModule } from '@angular/material/slide-toggle'
import { MatToolbarModule } from '@angular/material/toolbar'
import { EditsService } from "../../core/services/edits.service";
import {MatRadioModule} from "@angular/material/radio";
import {MAT_DIALOG_DATA} from "@angular/material/dialog";
import {FormsModule} from "@angular/forms";

/**
 * Side panel contents element for edition mode
 */
@Component({
  selector: 'app-sidenav-edits',
  templateUrl: './sidenav-edits.component.html',
  styleUrls: ['./sidenav-edits.component.scss'],
  standalone: true,
  imports: [MatSlideToggleModule, NgIf, MatIconModule, MatButtonModule, MatToolbarModule, MatRadioModule, FormsModule],
})
export class SidenavEditsComponent {
  constructor(public editsService: EditsService) {}
  @Inject(MAT_DIALOG_DATA) public request: string='pf/dc_pf'

  public sendButton() {
    this.editsService.mapService.askData(this.request)
    this.editsService.mapService.map.closePopup()
  }
}
