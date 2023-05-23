import {Component, Input} from '@angular/core';
import {Bus} from "../models/bus.model";
import {MatTabsModule} from "@angular/material/tabs";

@Component({
  selector: 'app-businfo',
  templateUrl: './businfo.component.html',
  styleUrls: ['./businfo.component.scss'],
  standalone: true,
  imports: [
    MatTabsModule
  ]
})
export class BusinfoComponent {
  @Input() bus!: Bus;

}
