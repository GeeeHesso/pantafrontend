import { AsyncPipe, NgIf } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDrawer, MatSidenavModule } from '@angular/material/sidenav';
import { MapComponent } from '../map/map.component';
import { containerService } from '../services/container.service';
import {BusinfoComponent} from "../businfo/businfo.component";
import {BranchinfoComponent} from "../branchinfo/branchinfo.component";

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
    BranchinfoComponent
  ],
})
export class ContainerComponent implements OnInit {
  @ViewChild('drawer', { static: false }) drawer!: MatDrawer;

  constructor(public containerService: containerService) {}

  ngOnInit() {
    //TODO: reimplement when edit on side panel
    /*this.containerService.isSidebarOpen$.subscribe((isOpen: boolean) => {
      this.drawer?.toggle();
    });*/
  }
}
