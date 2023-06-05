import { Component } from '@angular/core';
import {MatSlideToggleModule} from "@angular/material/slide-toggle";
import {NgIf} from "@angular/common";
import {DataService} from "../services/data.service";
import {MatIconModule} from "@angular/material/icon";
import {MatButtonModule} from "@angular/material/button";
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

  constructor(public dataService: DataService) {}

  showGen = false
  showGenIcon = true
  showGenSize = true
  showGenColor = true

  showBranch = true
  showBranchColor = true
  showBranchWidth = true

  showTransformer = false
  showTransColor = true

  showLoad = true
  showLoadSize = true
}
