import {AsyncPipe, NgIf} from '@angular/common';
import {Component, OnInit, ViewChild} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatDrawer, MatSidenavModule} from '@angular/material/sidenav';
import {MapComponent} from '../map/map.component';
import {containerService} from '../services/container.service';
import {BusinfoComponent} from "../businfo/businfo.component";
import {BranchinfoComponent} from "../branchinfo/branchinfo.component";
import {MatToolbarModule} from "@angular/material/toolbar";
import {MatIconModule} from "@angular/material/icon";
import {LegendMapComponent} from "../legend-map/legend-map.component";
import {SettingsMapComponent} from "../settings-map/settings-map.component";
import {MatInputModule} from "@angular/material/input";
import {MatDatepickerModule} from "@angular/material/datepicker";
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatNativeDateModule} from "@angular/material/core";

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
    BranchinfoComponent,
    MatToolbarModule,
    MatIconModule,
    LegendMapComponent,
    SettingsMapComponent,
    MatFormFieldModule, MatInputModule, MatDatepickerModule, MatNativeDateModule
  ],
})
export class ContainerComponent implements OnInit {
  @ViewChild('legend', {static: false}) legendDrawer!: MatDrawer;
  @ViewChild('settings', {static: false}) settingsDrawer!: MatDrawer;

  constructor(public containerService: containerService) {
  }

  openLegendDrawer() {
    this.containerService.isSidebarOpen$.next(false);
    this.settingsDrawer.close()
    this.legendDrawer.toggle()
  }

  openSettingsDrawer() {
    this.legendDrawer.close()
    if (this.settingsDrawer.opened)
      this.containerService.isSidebarOpen$.next(false);
    else
      this.containerService.isSidebarOpen$.next(true);
  }

  ngOnInit() {
    this.containerService.isSidebarOpen$.subscribe((isOpen: boolean) => {
      if (!this.legendDrawer?.opened) {
        this.settingsDrawer?.toggle()
      }
    });
  }
}
