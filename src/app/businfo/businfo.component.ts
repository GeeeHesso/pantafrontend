import {NgForOf, NgIf} from '@angular/common';
import { Component, Input} from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { Bus } from '../models/bus.model';
import {Branch} from "../models/branch.model";
import {MatCardModule} from "@angular/material/card";
import {MatIconModule} from "@angular/material/icon";
import {ContainerService} from "../services/container.service";
import {DirectivesModule} from "../directives.module";
import {MatSlideToggleModule} from "@angular/material/slide-toggle";

@Component({
  selector: 'app-businfo',
  templateUrl: './businfo.component.html',
  styleUrls: ['./businfo.component.scss'],
  standalone: true,
  imports: [MatTabsModule, NgIf, NgForOf, MatCardModule, MatIconModule, DirectivesModule, MatSlideToggleModule],
})
export class BusinfoComponent {
  constructor(public containerService: ContainerService) {}
  @Input() buses!: Bus[];
  @Input() transformers!: Branch[];
}
