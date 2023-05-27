import {AsyncPipe, NgIf, Time} from '@angular/common';
import {Component, OnInit, ViewChild} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatDrawer, MatSidenavModule} from '@angular/material/sidenav';
import {MapComponent} from '../map/map.component';
import {BusinfoComponent} from "../businfo/businfo.component";
import {BranchinfoComponent} from "../branchinfo/branchinfo.component";
import {MatToolbarModule} from "@angular/material/toolbar";
import {MatIconModule} from "@angular/material/icon";
import {LegendMapComponent} from "../legend-map/legend-map.component";
import {SettingsMapComponent} from "../settings-map/settings-map.component";
import {MatInputModule} from "@angular/material/input";
import {MatDatepickerInputEvent, MatDatepickerModule} from "@angular/material/datepicker";
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatNativeDateModule} from "@angular/material/core";
import {NgxMatDatetimePickerModule,NgxMatNativeDateModule,NgxMatTimepickerModule} from '@angular-material-components/datetime-picker';
import {FormControl, ReactiveFormsModule} from "@angular/forms";
import {ContainerService} from "../services/container.service";
import {MapService} from "../services/map.service";

@Component({
  selector: 'app-container',
  templateUrl: './container.component.html',
  styleUrls: ['./container.component.scss'],
  standalone: true,
  imports: [
    NgIf, AsyncPipe,
    MatSidenavModule, MatButtonModule, MatToolbarModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatDatepickerModule, MatNativeDateModule,
    NgxMatDatetimePickerModule, NgxMatTimepickerModule, NgxMatNativeDateModule,
    MapComponent, BusinfoComponent, BranchinfoComponent,
    LegendMapComponent, SettingsMapComponent, ReactiveFormsModule
  ],
})
export class ContainerComponent implements OnInit {
  @ViewChild('legend', {static: false}) legendDrawer!: MatDrawer;
  @ViewChild('settings', {static: false}) settingsDrawer!: MatDrawer;
  public minDate: Date;
  public maxDate: Date;
  public defaultDate: FormControl;
  private _dateInput!: Date;
  private _timeInput!: Time;

  constructor(public containerService: ContainerService, private _mapService: MapService) {
    this.minDate = new Date(2015, 0, 1);
    this.maxDate = new Date(2023, 1, 28);
    this.defaultDate = new FormControl(this.maxDate);
    this._dateInput = this.maxDate;
    this._timeInput = {hours: 12, minutes:0}
  }

  ngOnInit() {
    this.containerService.isSidebarOpen$.subscribe((isOpen: boolean) => {
      if (!this.legendDrawer?.opened) {
        this.settingsDrawer?.toggle()
      }
    })

    //TODO: delete ts-ignore
    let timeElement = document.getElementById('time');
    timeElement!.addEventListener('input', (e: Event) => {
        // @ts-ignore
        let hour = e.target.value.split(':')[0]
        // @ts-ignore
      let minute = e.target.value.split(':')[1]
        // @ts-ignore
        e.target.value = `${hour}:00`
        // @ts-ignore
        this._timeInput = {hours: hour, minutes:minute}
    })
  }

  toggleLegendDrawer() {
    this.containerService.isSidebarOpen$.next(false);
    this.settingsDrawer.close()
    this.legendDrawer.toggle()
  }

  toggleSettingsDrawer() {
    this.legendDrawer.close()
    if (this.settingsDrawer.opened)
      this.containerService.isSidebarOpen$.next(false);
    else
      this.containerService.isSidebarOpen$.next(true);
  }

  // Date time picker
  dateChange(event: MatDatepickerInputEvent<Date>){
    console.log("dateChange")
    if (event.value){
      this._dateInput = event.value;
    }
  }

  chargeNewJson(){
    const YEAR = this._dateInput.getFullYear();
    const MONTH = this._dateInput.getMonth()+1;
    const DAY = this._dateInput.getDate();
    const HOUR = this._timeInput.hours;
    console.log("chargeNewJson:" + YEAR+" "+MONTH+" "+DAY+" "+HOUR)
    const datetime = [
      {
      "date": {
        "year": YEAR,
        "month": MONTH,
        "day": DAY,
        "hour": HOUR
      }
    }]
    let jsonObject: JSON;
    jsonObject = <JSON><unknown>datetime;

    this._mapService.askData(jsonObject);
  }


}
