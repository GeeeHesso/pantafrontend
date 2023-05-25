import { NgIf } from '@angular/common';
import { Component, Input} from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import {Branch} from "../models/branch.model";

@Component({
  selector: 'app-branchinfo',
  templateUrl: './branchinfo.component.html',
  styleUrls: ['./branchinfo.component.scss'],
  standalone: true,
  imports: [MatTabsModule, NgIf],
})
export class BranchinfoComponent {
  @Input() branch!: Branch;

}
