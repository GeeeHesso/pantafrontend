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
  @Input() baseMVA! : number;
  constructor(public containerService: containerService) {
  }

  ngOnInit() {
    this.containerService.info$.subscribe((info: any) => {
      if (info != null){
        this.baseMVA = info.baseMVA;
        this.bus1 = info.bus1;
        this.load1 = info.load1;
        this.load1.consumeMW = Math.round(((this.load1.pd * info.baseMVA) + Number.EPSILON) * 100) / 100;
        if (info.bus2 != null){
          this.bus2 = info.bus2;
          this.load2 = info.load2;
          this.load2.consumeMW = Math.round(((this.load2.pd * info.baseMVA) + Number.EPSILON) * 100) / 100;
        }
        this.gen1 = info.gen1;
        this.gen1.produceMW = Math.round(((this.gen1.pg * info.baseMVA) + Number.EPSILON) * 100) / 100;
        this.gen1.maxMW = Math.round(((this.gen1.pmax * info.baseMVA) + Number.EPSILON) * 100) / 100;
        if (info.gen2 != null){
          this.gen2 = info.gen2;
          this.gen2.produceMW = Math.round(((this.gen2.pg * info.baseMVA) + Number.EPSILON) * 100) / 100;
          this.gen2.maxMW = Math.round(((this.gen2.pg * info.baseMVA) + Number.EPSILON) * 100) / 100;
        }
      }
    })
  }
}
