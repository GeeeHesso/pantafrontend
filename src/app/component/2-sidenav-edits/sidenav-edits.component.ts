import { NgIf } from '@angular/common'
import {Component, Inject, OnInit} from '@angular/core'
import { MatButtonModule } from '@angular/material/button'
import { MatIconModule } from '@angular/material/icon'
import { MatSlideToggleModule } from '@angular/material/slide-toggle'
import { MatToolbarModule } from '@angular/material/toolbar'
import { EditsService } from "../../core/services/edits.service";
import {MatRadioModule} from "@angular/material/radio";
import {MAT_DIALOG_DATA} from "@angular/material/dialog";
import {FormsModule} from "@angular/forms";
import {MatCardModule} from "@angular/material/card";

/**
 * Side panel contents element for edition mode
 */
@Component({
  selector: 'app-sidenav-edits',
  templateUrl: './sidenav-edits.component.html',
  styleUrls: ['./sidenav-edits.component.scss'],
  standalone: true,
  imports: [MatSlideToggleModule, NgIf, MatIconModule, MatButtonModule, MatToolbarModule, MatRadioModule, FormsModule, MatCardModule],
})
export class SidenavEditsComponent implements OnInit{
  public editedTotalProd:number = 0
  public editedTotalCons:number = 0
  constructor(public editsService: EditsService) {}
  @Inject(MAT_DIALOG_DATA) public current: string='dc'
  @Inject(MAT_DIALOG_DATA) public flow: string='pf'

  ngOnInit() {
    this.editsService.mapService.dataService.editedTotalProd$.subscribe((val: number) => {
      this.editedTotalProd = Math.round(val)
    })
    this.editsService.mapService.dataService.editedTotalCons$.subscribe((val: number) => {
      this.editedTotalCons = Math.round(val)
    })
  }

  public sendButton(): void {
    const request = this.flow+"/"+this.current+"_"+this.flow
    this.editsService.mapService.askData(request)
    this.editsService.mapService.map.closePopup()
  }
}
