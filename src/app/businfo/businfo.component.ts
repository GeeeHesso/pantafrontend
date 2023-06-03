import {NgForOf, NgIf} from '@angular/common';
import { Component, Input} from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { Bus } from '../models/bus.model';
import {Branch} from "../models/branch.model";
import {MatCardModule} from "@angular/material/card";
import {MatIconModule} from "@angular/material/icon";

@Component({
  selector: 'app-businfo',
  templateUrl: './businfo.component.html',
  styleUrls: ['./businfo.component.scss'],
  standalone: true,
  imports: [MatTabsModule, NgIf, NgForOf, MatCardModule, MatIconModule],
})
export class BusinfoComponent {
  @Input() buses!: Bus[];
  @Input() transformers!: Branch[];


  //@Input() load1!: Load;
  //@Input() load2!: Load;
  //@Input() gen1!: Gen;
  //@Input() gen11!: Gen;
  //@Input() gen2!: Gen;
  //@Input() gen22!: Gen;
  //@Input() baseMVA! : number;
}
