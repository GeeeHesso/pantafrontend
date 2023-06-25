import {NgForOf, NgIf} from '@angular/common';
import { Component, Input} from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { Bus } from '../models/bus.model';
import {Branch} from "../models/branch.model";
import {MatCardModule} from "@angular/material/card";
import {MatIconModule} from "@angular/material/icon";
import {ContainerService} from "../services/container.service";
import {Gen} from "../models/gen.model";
import {Load} from "../models/load.model";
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

  saveGen(gen: Gen){
    if (gen.newProduceMW > gen.maxMW){
      gen.newProduceMW = gen.maxMW
    }
    if (gen.newProduceMW !== gen.produceMW){
      this.containerService.editionMade = true;
      gen.produceMW = gen.newProduceMW
      gen.pg = gen.newProduceMW / this.containerService.mapService.pantagruelData.baseMVA
      this.containerService.handleDrawerInEditMode()
    }
  }

  saveLoad(load: Load){
    if (load.newConsumeMW > 1000){
      load.newConsumeMW = 1000
    }
    if (load.newConsumeMW !== load.consumeMW){
      this.containerService.editionMade = true
      load.consumeMW = load.newConsumeMW
      load.pd = load.newConsumeMW / this.containerService.mapService.pantagruelData.baseMVA
      this.containerService.handleDrawerInEditMode()
    }
  }
}
