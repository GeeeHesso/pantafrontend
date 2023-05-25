import { NgIf } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { Bus } from '../models/bus.model';
import { Gen } from '../models/gen.model';
import { Load } from '../models/load.model';
import { containerService } from '../services/container.service';
import {Pantagruel} from "../models/pantagruel";

@Component({
  selector: 'app-businfo',
  templateUrl: './businfo.component.html',
  styleUrls: ['./businfo.component.scss'],
  standalone: true,
  imports: [MatTabsModule, NgIf],
})
export class BusinfoComponent implements OnInit {
  bus!: Bus;
  @Input() bus1!: Bus;
  @Input() bus2!: Bus;
  @Input() load1!: Load;
  @Input() load2!: Load;
  @Input() gen1!: Gen;
  @Input() gen2!: Gen;
  constructor(public containerService: containerService) {
  }

  ngOnInit() {
    this.containerService.currentBus$.subscribe((bus: Bus) => {
      this.bus1 = bus;
    })
  }
}
