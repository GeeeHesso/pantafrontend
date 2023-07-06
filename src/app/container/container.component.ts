import {AsyncPipe, DatePipe, NgIf, NgStyle} from '@angular/common'
import { Component, Inject, OnInit, ViewChild } from '@angular/core'
import {FormControl, FormsModule, ReactiveFormsModule} from '@angular/forms'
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
import { BehaviorSubject,} from 'rxjs'
import { PANTAGRUEL_DATA} from '../core/core.const'
import { Pantagruel } from '../core/models/pantagruel'
import { ContainerService } from '../core/services/container.service'
import { DataService } from '../core/services/data.service'
import { MapService } from '../core/services/map.service'
import { DrawerEditsComponent } from '../drawer-edits/drawer-edits.component'
import { DrawerOptionsComponent } from '../drawer-options/drawer-options.component'
import { MapComponent } from '../map/map.component'
import { getDownloadURL, ref, uploadString } from "firebase/storage"
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef} from "@angular/material/dialog";
import { ResolveEnd, Router} from "@angular/router";
import { Clipboard } from '@angular/cdk/clipboard';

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
  public fileName!: string
  public title!: string

  constructor(
    public containerService: ContainerService,
    public mapService: MapService,
    private _dataService: DataService,
    @Inject(PANTAGRUEL_DATA) private _pantagruelData: BehaviorSubject<Pantagruel>,
    public dialog: MatDialog,
    private datePipe: DatePipe,
    public _router: Router,
    @Inject(Window) private _window: Window,
    private clipboard: Clipboard
    ) {
    this.minDate = new Date(2015, 0, 1)
    this.maxDate = new Date(2023, 1, 28)

    this._router.events.subscribe((routerData) => {
      if (routerData instanceof ResolveEnd) {
        this.mapService.initMap()

        if (routerData.url === "/") {
          this.mapService.getData()
        } else {
          this.fileName = routerData.url.substring(11)
          this.title = routerData.url.slice(29, -5).replace(/-/g, ' ')
          const fileRef = "scenarios/"+this.fileName
          const dataRef = ref(this.mapService.firebaseStorage, fileRef);
          this.mapService.scenarioMode = true
          getDownloadURL(dataRef)
            .then((FirebaseUrl) => {
              this.mapService.getData(FirebaseUrl)
            })
            .catch((error) => {
              //ToDo: display error message
              this._router.navigate(['']).then(()=>this.mapService.getData())
            });
        }
      }
    })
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

  leaveScenarioMode(){
    this._router.navigate(['']).then(r => window.location.reload())
  }

  save(){
    const dialogRef = this.dialog.open(DialogFilename, {
      data: {fileName: this.fileName},
    });

    //ToDo: dont save/close if name empty
    dialogRef.afterClosed().subscribe(result => {
      this.fileName = result;
      const nowDate = new Date()
      const nowStr = this.datePipe.transform(nowDate, "yyyy-MM-dd-h-mm-ss")
      let fileName = result.replace(/ /g, "-").replace(/[^a-zA-Z0-9-]/g, "")
      fileName = nowStr+fileName+".json"
      let dataRef = ref(this.mapService.firebaseStorage, "scenarios/"+fileName);
      const PantagruelSTR = JSON.stringify(this._pantagruelData.getValue());

      uploadString(dataRef, PantagruelSTR).then((snapshot) => {
        let hostname = this._window.location.hostname
        if (hostname === 'localhost'){
          hostname = 'http://localhost:4200/?scenario='+fileName
        } else{
          hostname = 'https://'+hostname+"/?scenario="+fileName
        }
        this.clipboard.copy(hostname)
        this.mapService.showSnackbar("Link copied to clipboard!")
      });
    });
  }
}

export interface DialogData {
  fileName: string;
  options: any ;
}

@Component({
  selector: 'dialog-filename',
  templateUrl: 'dialog-filename.html',
  standalone: true,
  imports: [MatDialogModule, MatFormFieldModule, MatInputModule, FormsModule, MatButtonModule],
})
export class DialogFilename {
  constructor(
    public dialogRef: MatDialogRef<DialogFilename>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
  ) {}

  onNoClick(): void {
    this.dialogRef.close();
  }
}
