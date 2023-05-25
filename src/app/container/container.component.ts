import { AsyncPipe, NgIf } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDrawer, MatSidenavModule } from '@angular/material/sidenav';
import { BusinfoComponent } from '../businfo/businfo.component';
import { MapComponent } from '../map/map.component';
import { containerService } from '../services/container.service';

@Component({
  selector: 'app-container',
  templateUrl: './container.component.html',
  styleUrls: ['./container.component.scss'],
  standalone: true,
  imports: [
    NgIf,
    AsyncPipe,
    MatSidenavModule,
    MatButtonModule,
    MapComponent,
    BusinfoComponent,
  ],
})
export class ContainerComponent implements OnInit {
  @ViewChild('drawer', { static: false }) drawer!: MatDrawer;

  constructor(public containerService: containerService) {}

  ngOnInit() {
    this.containerService.isSidebarOpen$.subscribe((isOpen: boolean) => {
      this.drawer.toggle();
    });
  }
}
