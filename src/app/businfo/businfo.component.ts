import { NgIf } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { Bus } from '../models/bus.model';
import { Gen } from '../models/gen.model';
import { Load } from '../models/load.model';
import { containerService } from '../services/container.service';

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
    this.containerService.info$.subscribe((info: any) => {
      if (info != null){
        this.bus1 = info.bus1;
        this.bus2 = info.bus2;
        this.load1 = info.load1;
        this.load2 = info.load2;
        this.gen1 = info.gen1;
        this.gen2 = info.gen2;
      }
    })
  }
}
