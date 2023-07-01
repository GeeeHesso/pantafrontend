import {NgForOf, NgIf} from '@angular/common';
import { Component, Input} from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { Bus } from '../models/bus.model';
import {Branch} from "../models/branch.model";
import {MatCardModule} from "@angular/material/card";
import {MatIconModule} from "@angular/material/icon";
import {ContainerService} from "../services/container.service";
import {DirectivesModule} from "../directives.module";

@Component({
  selector: 'app-businfo',
  templateUrl: './businfo.component.html',
  styleUrls: ['./businfo.component.scss'],
  standalone: true,
  imports: [MatTabsModule, NgIf, NgForOf, MatCardModule, MatIconModule, DirectivesModule],
})
export class BusinfoComponent {
  constructor(public containerService: ContainerService) {}
  @Input() buses!: Bus[];
  @Input() transformers!: Branch[];

  /*cancelGen(gen: Gen){
    this.containerService.editMode = false
    gen.produceMW = gen.produceMW
    gen.pg = gen.produceMW / this.containerService.mapService.pantagruelData.baseMVA
  }*/


}
