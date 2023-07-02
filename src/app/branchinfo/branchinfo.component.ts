import {NgForOf, NgIf} from '@angular/common';
import { Component, Input} from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import {Branch} from "../models/branch.model";
import {MatCardModule} from "@angular/material/card";
import {ContainerService} from "../services/container.service";
import {MatIconModule} from "@angular/material/icon";
import {DirectivesModule} from "../directives.module";
import { MatSlideToggleModule} from "@angular/material/slide-toggle";

@Component({
  selector: 'app-branchinfo',
  templateUrl: './branchinfo.component.html',
  styleUrls: ['./branchinfo.component.scss'],
  standalone: true,
  imports: [MatTabsModule, NgIf, NgForOf, MatCardModule, MatIconModule, DirectivesModule, MatSlideToggleModule],
})
export class BranchinfoComponent {
  constructor(public containerService: ContainerService) {}
  @Input() branchesFT!: Branch[];
  @Input() branchesTF!: Branch[];


}
