import {Component, Input} from '@angular/core';
import {Bus} from "../models/bus.model";
import {MatTabsModule} from "@angular/material/tabs";
import {Load} from "../models/load.model";
import {Gen} from "../models/gen.model";
import {NgIf} from "@angular/common";

@Component({
  selector: 'app-businfo',
  templateUrl: './businfo.component.html',
  styleUrls: ['./businfo.component.scss'],
  standalone: true,
  imports: [
    MatTabsModule,
    NgIf
  ]
})
export class BusinfoComponent {
  @Input() bus!: Bus;
  @Input() bus1!: Bus;
  @Input() bus2!: Bus;
  @Input() load1!: Load;
  @Input() load2!: Load;
  @Input() gen1!: Gen;
  @Input() gen2!: Gen;


}
