import {NgForOf, NgIf} from '@angular/common';
import { Component, Input} from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { Bus } from '../models/bus.model';
import {Branch} from "../models/branch.model";
import {MatCardModule} from "@angular/material/card";
import {MatIconModule} from "@angular/material/icon";
import {ContainerService} from "../services/container.service";
import {Gen} from "../models/gen.model";

@Component({
  selector: 'app-businfo',
  templateUrl: './businfo.component.html',
  styleUrls: ['./businfo.component.scss'],
  standalone: true,
  imports: [MatTabsModule, NgIf, NgForOf, MatCardModule, MatIconModule],
})
export class BusinfoComponent {
  constructor(public containerService: ContainerService) {}
  @Input() buses!: Bus[];
  @Input() transformers!: Branch[];

  editData(e: Event, gen: Gen){
    console.log((e.target as HTMLTextAreaElement).value)
    let value = Number((e.target as HTMLTextAreaElement).value)
    //TODO : handle the second exceeding
    if (value > gen.maxMW){
      value = gen.maxMW
    } else if (value < 0) {
      value = 0
    }
    gen.produceMW = value
    gen.pg = value / this.containerService.mapService.pantagruelData.baseMVA
  }
}
