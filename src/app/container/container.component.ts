import { AsyncPipe, NgIf, NgStyle } from '@angular/common'
import { Component, Inject, OnInit, ViewChild } from '@angular/core'
import { FormControl, ReactiveFormsModule } from '@angular/forms'
import { MatButtonModule } from '@angular/material/button'
import { MatNativeDateModule } from '@angular/material/core'
import { MatDatepickerInputEvent, MatDatepickerModule } from '@angular/material/datepicker'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatIconModule } from '@angular/material/icon'
import { MatInputModule } from '@angular/material/input'
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'
import { MatSelectModule } from '@angular/material/select'
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav'
import { MatToolbarModule } from '@angular/material/toolbar'
import { BehaviorSubject } from 'rxjs'
import { PANTAGRUEL_DATA } from '../core/core.const'
import { Pantagruel } from '../core/models/pantagruel'
import { ContainerService } from '../core/services/container.service'
import { DataService } from '../core/services/data.service'
import { MapService } from '../core/services/map.service'
import { DrawerEditsComponent } from '../drawer-edits/drawer-edits.component'
import { DrawerOptionsComponent } from '../drawer-options/drawer-options.component'
import { MapComponent } from '../map/map.component'

@Component({
  selector: 'app-container',
  templateUrl: './container.component.html',
  styleUrls: ['./container.component.scss'],
  standalone: true,
  imports: [
    NgIf,
    AsyncPipe,
    ReactiveFormsModule,
    MatSidenavModule,
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
    MapComponent,
    DrawerOptionsComponent,
    MatSelectModule,
    NgStyle,
    DrawerEditsComponent,
  ],
})
export class ContainerComponent implements OnInit {
  @ViewChild('drawer', { static: false }) drawer!: MatSidenav
  public minDate: Date
  public maxDate: Date
  public defaultDate!: FormControl
  private _dateInput!: Date
  public timeInput!: number

  constructor(
    public containerService: ContainerService,
    public mapService: MapService,
    private _dataService: DataService,
    @Inject(PANTAGRUEL_DATA) private _pantagruelData: BehaviorSubject<Pantagruel>,
  ) {
    this.minDate = new Date(2015, 0, 1)
    this.maxDate = new Date(2023, 1, 28)
  }

  ngOnInit() {
    /**
     * Date and time input field change with the value given by the json file
     */
    this._dataService.currentDateTime$.subscribe((date: Date) => {
      this.defaultDate = new FormControl(date)
      let hour = date.getHours()
      this._dateInput = date
      this.timeInput = hour
    })
  }

  isOpened(drawer: string) {
    return this.containerService.drawerOpened == drawer
  }

  toggleOptionsDrawer() {
    if (this.containerService.drawerOpened == 'options') {
      this.containerService.drawerOpened = 'none'
      this.drawer.close()
    } else {
      this.containerService.drawerOpened = 'options'
      this.drawer.open()
    }
  }

  toggleEditsDrawer() {
    if (this.containerService.drawerOpened == 'edits') {
      this.containerService.drawerOpened = 'none'
      this.drawer.close()
    } else {
      this.containerService.drawerOpened = 'edits'
      this.drawer.open()
    }
  }

  /**
   * Update date value each time the hour input is edited
   * @param event
   */
  dateChange(event: MatDatepickerInputEvent<Date>) {
    console.log('The date has been changed')
    if (event.value) {
      this._dateInput = event.value
    }
  }

  /**
   * Validate the new dateTime selected to charge new data
   */
  changeDateTime() {
    this.mapService.isDataLoading$.next(true)
    const YEAR = this._dateInput.getFullYear()
    const MONTH = this._dateInput.getMonth() + 1
    const DAY = this._dateInput.getDate()
    const HOUR: number = this.timeInput
    const dateTime = {
      year: YEAR,
      month: MONTH,
      day: DAY,
      hour: HOUR,
    }

    this.mapService.askDataDateTime(dateTime)

    console.log(
      'POST API data : ' +
        dateTime.day +
        '/' +
        dateTime.month +
        '/' +
        dateTime.year +
        ' ' +
        dateTime.hour +
        ':00',
    )
  }
}
