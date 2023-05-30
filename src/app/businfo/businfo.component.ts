import { NgIf } from '@angular/common';
import { Component, Input} from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { Bus } from '../models/bus.model';
import { Gen } from '../models/gen.model';
import { Load } from '../models/load.model';

@Component({
  selector: 'app-businfo',
  templateUrl: './businfo.component.html',
  styleUrls: ['./businfo.component.scss'],
  standalone: true,
  imports: [MatTabsModule, NgIf],
})
export class BusinfoComponent {
  @Input() bus1!: Bus;
  @Input() bus2!: Bus;
  @Input() load1!: Load;
  @Input() load2!: Load;
  @Input() gen1!: Gen;
  @Input() gen11!: Gen;
  @Input() gen2!: Gen;
  @Input() gen22!: Gen;
  @Input() baseMVA! : number;
}
