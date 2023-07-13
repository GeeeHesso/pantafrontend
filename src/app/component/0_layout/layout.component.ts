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
import { PANTAGRUEL_DATA} from '../../core/core.const'
import { Pantagruel } from '../../core/models/pantagruel'
import { DataService } from '../../core/services/data.service'
import { MapService } from '../../core/services/map.service'
import { MapComponent } from '../1_map/map.component'
import { getDownloadURL, ref as refStorage, uploadString } from "firebase/storage"
import { ref as refDb, set, get, child} from "firebase/database";
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef} from "@angular/material/dialog";
import { ResolveEnd, Router} from "@angular/router";
import { Clipboard } from '@angular/cdk/clipboard';
import {FirebaseService} from "../../core/services/firebase.service";
import {SidenavOptionsComponent} from "../2-sidenav-options/sidenav-options.component";
import {SidenavEditsComponent} from "../2-sidenav-edits/sidenav-edits.component";
import {EditsService} from "../../core/services/edits.service";
// @ts-ignore
import domToImageMore from 'dom-to-image-more';
import {MatRadioModule} from "@angular/material/radio";


/**
 * Main layout contains toolbar
 * calls side panels, map, dialog window
 */
@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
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
    SidenavEditsComponent,
    SidenavOptionsComponent,
    MatSelectModule,
    NgStyle,
  ],
})
export class LayoutComponent implements OnInit {
  @ViewChild('sidenav', { static: false }) sidenav!: MatSidenav
  public minDate: Date
  public maxDate: Date
  public defaultDate!: FormControl
  public timeInput!: number
  public title!: string
  private _dateInput!: Date
  private _jsonFileName!: string

  constructor(
    public mapService: MapService,
    public editsService: EditsService,
    public firebaseService: FirebaseService,
    @Inject(PANTAGRUEL_DATA) private _pantagruelData: BehaviorSubject<Pantagruel>,
    private _dataService: DataService,
    private _dialog: MatDialog,
    private _router: Router,
  ) {
    this.minDate = new Date(2015, 0, 1)
    this.maxDate = new Date(2023, 1, 28)

    this._router.events.subscribe((routerData) => {
      if (routerData instanceof ResolveEnd) {

        this.mapService.initOptionsFromLS()
        if (!routerData.url.includes("?scenarios=")) {
          this.mapService.initMap()
          this.mapService.getData()

        } else { // In case of scenario url
          this._jsonFileName = routerData.url.substring(11)
          let fileName = routerData.url.slice(11, -5)
          this.title = routerData.url.slice(30, -5).replace(/-/g, ' ')
          const FILE_REF = "scenarios/"+this._jsonFileName
          const DATA_REF = refStorage(this.firebaseService.firebaseStorage, FILE_REF);
          this.mapService.scenarioMode = true

          getDownloadURL(DATA_REF)
            .then((FirebaseUrl) => {
              this.mapService.getData(FirebaseUrl)

              // Define options with saved one
              const PATH = "ScenarioOptions/"+fileName
              get(child(refDb(this.firebaseService.firebaseRealtimeDB), PATH)).then((snapshot) => {
                if (snapshot.exists()) {
                  this.mapService.selectedOptions = snapshot.val()
                  this.mapService.initMap()
                } else {
                  this.mapService.initMap()
                  console.log("Options of this scenarios not available");
                }
              }).catch((error) => {
                this.mapService.initMap()
                console.error(error);
                console.log("Options of this scenarios not available");
              });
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

  isOpened(sidenav: string) {
    return this.editsService.sidenavOpened == sidenav
  }

  toggleOptionsSidenav() {
    if (this.editsService.sidenavOpened == 'options') {
      this.editsService.sidenavOpened = 'none'
      this.sidenav.close()
    } else {
      this.editsService.sidenavOpened = 'options'
      this.sidenav.open()
    }
  }

  toggleEditsSidenav() {
    if (this.editsService.sidenavOpened == 'edits') {
      this.editsService.sidenavOpened = 'none'
      this.sidenav.close()
    } else {
      this.editsService.sidenavOpened = 'edits'
      this.sidenav.open()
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
    const DATE_TIME = {
      year: YEAR,
      month: MONTH,
      day: DAY,
      hour: HOUR,
    }

    this.mapService.askDataDateTime(DATE_TIME)

    console.log(
      'POST API data : ' +
      DATE_TIME.day +
      '/' +
      DATE_TIME.month +
      '/' +
      DATE_TIME.year +
      ' ' +
      DATE_TIME.hour +
      ':00',
    )
  }

  leaveScenarioMode(){
    this._router.navigate(['']).then(() => window.location.reload())
  }

  public async exportImage() {
    this._dialog.open(DialogImage, {
      data: {fileType: 'JPG'},
    });
  }

  share(){
    this._dialog.open(DialogLink, {
      data: {fileName: this._jsonFileName},
    });
  }
}

@Component({
  selector: 'dialog-image',
  templateUrl: 'dialog-image.html',
  styles: ['mat-spinner { margin: auto; }'],
  standalone: true,
  imports: [MatDialogModule, MatFormFieldModule, MatInputModule, FormsModule, MatButtonModule, NgIf, MatRadioModule, MatProgressSpinnerModule, AsyncPipe],
})
export class DialogImage {
  public isImageLoading$: BehaviorSubject<boolean> = new BehaviorSubject(false)

  constructor(
    public dialogRef: MatDialogRef<DialogImage>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
  ) {}

  public onCancelClick(): void {
    this.dialogRef.close();
  }

  public async createImage() {
    this.isImageLoading$.next(true)
    await new Promise(f => setTimeout(f, 100));


    const leafletMapPane = document.getElementsByClassName('leaflet-map-pane') as HTMLCollectionOf<Element>
    const map = leafletMapPane[0]
    const mapforSize = document.getElementById('map') as HTMLElement

    const width = mapforSize.clientWidth;
    const height = mapforSize.clientHeight;

    if (this.data.fileType == "SVG") {
      domToImageMore.toSvg(map, {width, height})
        .then((dataUrl: string) => {
          var link = document.createElement('a');
          link.download = 'map.svg';
          link.href = dataUrl;
          link.click();
          this.isImageLoading$.next(false)
          this.dialogRef.close()
        });
    } else if (this.data.fileType == "PNG") {
      domToImageMore.toPng(map, {width, height})
        .then((dataUrl: string) => {
          var link = document.createElement('a');
          link.download = 'map.png';
          link.href = dataUrl;
          link.click();
          this.isImageLoading$.next(false)
          this.dialogRef.close()
        });
    } else {
      domToImageMore.toJpeg(map, {width, height})
        .then((dataUrl: string) => {
          var link = document.createElement('a');
          link.download = 'map.jpg';
          link.href = dataUrl;
          link.click();
          this.isImageLoading$.next(false)
          this.dialogRef.close()
        });
    }
  }
}

export interface DialogData {
  fileName: string;
  fileType: string;
}

@Component({
  selector: 'dialog-link',
  templateUrl: 'dialog-link.html',
  standalone: true,
  imports: [MatDialogModule, MatFormFieldModule, MatInputModule, FormsModule, MatButtonModule, NgIf],
})
export class DialogLink {
  private _jsonFileName!: string
  public link: string = ""

  constructor(
    public dialogRef: MatDialogRef<DialogLink>,
    @Inject(PANTAGRUEL_DATA) private _pantagruelData: BehaviorSubject<Pantagruel>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    @Inject(Window) private _window: Window,
    private _clipboard: Clipboard,
    private _datePipe: DatePipe,
    public mapService: MapService,
    public firebaseService: FirebaseService,
  ) {}

  public onCancelClick(): void {
    this.dialogRef.close();
  }

  public createLink():void {
    if (this.data.fileName !== "" && this.data.fileName !== null && this.data.fileName !== undefined){
      const NOW_DATE = new Date()
      const NOW_STR = this._datePipe.transform(NOW_DATE, "yyyy-MM-dd-hh-mm-ss")
      let fileName = this.data.fileName.replace(/ /g, "-").replace(/[^a-zA-Z0-9-]/g, "")
      fileName = NOW_STR+fileName
      this._jsonFileName = fileName+".json"

      //Option to Firebase
      let optionsToSaved = this.mapService.selectedOptions
      optionsToSaved.center = this.mapService.map.getCenter()
      optionsToSaved.zoom = this.mapService.map.getZoom()
      set(refDb(this.firebaseService.firebaseRealtimeDB, 'ScenarioOptions/' + fileName), optionsToSaved )
        .then(r => console.log("Options send to firebase"));
      //ToDo handle error with firebase realtime database

      //Json to Firebase
      let dataRef = refStorage(this.firebaseService.firebaseStorage, "scenarios/"+this._jsonFileName);
      const PantagruelSTR = JSON.stringify(this._pantagruelData.getValue());

      uploadString(dataRef, PantagruelSTR).then((snapshot) => {
        //ToDo handle error with firebase storage
        this.link  = this._window.location.origin+this._window.location.pathname +"?scenario="+this._jsonFileName
      });
    }else {
      //ToDo required information
      console.log("empty filename")
    }
  }

  public copyToClipboard(): void{
    this._clipboard.copy(this.link )
    this.mapService.showSnackbar("Link copied to clipboard!")
  }
}
