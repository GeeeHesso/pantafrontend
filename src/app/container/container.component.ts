import {AsyncPipe, NgIf, Time} from '@angular/common';
import {Component, OnInit, ViewChild} from '@angular/core';
import {MatDrawer, MatSidenavModule} from '@angular/material/sidenav';
import {MapComponent} from '../map/map.component';
import {MatIconModule} from "@angular/material/icon";
import {LegendMapComponent} from "../legend-map/legend-map.component";
import {MatDatepickerInputEvent, MatDatepickerModule} from "@angular/material/datepicker";
import {FormControl, ReactiveFormsModule} from "@angular/forms";
import {ContainerService} from "../services/container.service";
import {MapService} from "../services/map.service";
import {MatToolbarModule} from "@angular/material/toolbar";
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatNativeDateModule} from "@angular/material/core";
import {MatInputModule} from "@angular/material/input";
import {MatButtonModule} from "@angular/material/button";
import {PANTAGRUEL_API_DATETIME_PATH} from "../global";
import {MatProgressSpinnerModule} from "@angular/material/progress-spinner";
import {DataService} from "../services/data.service";

@Component({
  selector: 'app-container',
  templateUrl: './container.component.html',
  styleUrls: ['./container.component.scss'],
  standalone: true,
  imports: [
    NgIf, AsyncPipe, ReactiveFormsModule,
    MatSidenavModule, MatButtonModule, MatToolbarModule,
    MatIconModule, MatFormFieldModule, MatInputModule,
    MatDatepickerModule, MatNativeDateModule, MatProgressSpinnerModule,
    MapComponent, LegendMapComponent
  ],
})
export class ContainerComponent implements OnInit {
  @ViewChild('legend', {static: false}) legendDrawer!: MatDrawer;
  //@ViewChild('settings', {static: false}) settingsDrawer!: MatDrawer;
  public minDate: Date;
  public maxDate: Date;
  public defaultDate!: FormControl;
  public defaultTime!: FormControl;
  private _dateInput!: Date;
  private _timeInput!: Time;

  constructor(public containerService: ContainerService, public mapService: MapService, private _dataService: DataService) {
    this.minDate = new Date(2015, 0, 1)
    this.maxDate = new Date(2023, 1, 28)
  }

  ngOnInit() {
   /* this.containerService.isSidebarOpen$.subscribe((isOpen: boolean) => {
      if (!this.legendDrawer?.opened) {
        this.settingsDrawer?.toggle()
      }
    })*/

    /**
     * Date and time input field change with the value given by the json file
     */
    this._dataService.currentDateTime$.subscribe((date: Date) => {
      this.defaultDate = new FormControl(date)
      this.defaultTime = new FormControl('0' + date.getHours() + ':00')
    })

    /**
     * Update local time value each time calendar picker is edited
     */
    //TODO: delete ts-ignore
    let timeElement = document.getElementById('time');
    timeElement!.addEventListener('input', (e: Event) => {
      // @ts-ignore
      let hour = e.target.value.split(':')[0];
      // @ts-ignore
      e.target.value = `${hour}:00`
      this._timeInput = {hours: hour, minutes: 0}
    })
  }

  toggleLegendDrawer() {
    this.containerService.isSidebarOpen$.next(false);
    //this.settingsDrawer.close()
    this.legendDrawer.toggle()
  }

  /*toggleSettingsDrawer() {
    this.legendDrawer.close()
    if (this.settingsDrawer.opened)
      this.containerService.isSidebarOpen$.next(false);
    else
      this.containerService.isSidebarOpen$.next(true);
  }*/

  /**
   * Update date value each time the hour input is edited
   * @param event
   */
  dateChange(event: MatDatepickerInputEvent<Date>) {
    console.log("The date has been changed")
    if (event.value) {
      this._dateInput = event.value;
    }
  }

  /**
   * Validate the new datetime selected to charge new data
   */
  changeDatetime() {
    this.mapService.isDataLoading$.next(true)
    const YEAR = this._dateInput.getFullYear();
    const MONTH = this._dateInput.getMonth() + 1;
    const DAY = this._dateInput.getDate();
    const HOUR: number = Number(this._timeInput.hours);
    const datetime =
      {
        "year": YEAR,
        "month": MONTH,
        "day": DAY,
        "hour": HOUR
      }
    this.mapService.pantagruelData.date = datetime
    if (this.mapService.pantagruelData.date == datetime) {
      console.log("POST API data : " + datetime.day + "/" + datetime.month + "/" + datetime.year + " " + datetime.hour + ":00")
      this.mapService.askData(PANTAGRUEL_API_DATETIME_PATH, this.mapService.pantagruelData);
    }
  }
}
