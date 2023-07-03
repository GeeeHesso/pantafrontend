import { NgForOf, NgIf } from '@angular/common'
import { Component, Input } from '@angular/core'
import { MatCardModule } from '@angular/material/card'
import { MatIconModule } from '@angular/material/icon'
import { MatSlideToggleModule } from '@angular/material/slide-toggle'
import { MatTabsModule } from '@angular/material/tabs'
import { Branch } from '../core/models/branch.model'
import { Bus } from '../core/models/bus.model'
import { ContainerService } from '../core/services/container.service'
import { GenContentCheckDirective } from './gen-content-check.directive'
import { LoadContentCheckDirective } from './load-content-check.directive'

@Component({
  selector: 'app-bus-info',
  templateUrl: './bus-info.component.html',
  styleUrls: ['./bus-info.component.scss'],
  standalone: true,
  imports: [
    NgIf,
    NgForOf,

    // Directives
    GenContentCheckDirective,
    LoadContentCheckDirective,

    // Mat
    MatTabsModule,
    MatCardModule,
    MatIconModule,
    MatSlideToggleModule,
  ],
})
export class BusInfoComponent {
  constructor(public containerService: ContainerService) {}
  @Input() buses!: Bus[]
  @Input() transformers!: Branch[]
}
