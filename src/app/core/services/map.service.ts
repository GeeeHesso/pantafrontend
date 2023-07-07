import { HttpClient } from '@angular/common/http'
import { Inject, Injectable } from '@angular/core'
import { MatSnackBar } from '@angular/material/snack-bar'
import * as L from 'leaflet'
import { LatLng } from 'leaflet'
import { BehaviorSubject } from 'rxjs'
import {
  PANTAGRUEL_API_AVAILABLE_DATES,
  PANTAGRUEL_API_DATETIME_PATH,
  PANTAGRUEL_API_DC_PF_PATH,
  PANTAGRUEL_API_DEFAULT_PATH,
  PANTAGRUEL_DATA,
  PANTAGRUEL_LOCAL_PATH,
} from '../core.const'
import { MapOptions } from '../models/options.model'
import { Pantagruel } from '../models/pantagruel'
import { BranchService } from './branch.service'
import { BusService } from './bus.service'
import { DataService } from './data.service'
import {initializeApp} from "firebase/app";
import {getStorage} from "firebase/storage";
import { getDatabase} from "firebase/database";

@Injectable({
  providedIn: 'root',
})
export class MapService {
  public map!: L.Map
  public scenarioMode: boolean = false
  public entsoeAvailableDate!: [Date]
  public originalData!: Pantagruel
  public lastResultData!: Pantagruel
  public isDataLoading$: BehaviorSubject<boolean> = new BehaviorSubject(true)
  public DEFAULT_OPTIONS: MapOptions = new MapOptions(
    false,
    true,
    true,
    true,
    true,
    true,
    false,
    false,
    true,
    false,
    false,
    6,
    new LatLng(48, 10),
  )
  public userOptions!: MapOptions
  public selectedOptions: MapOptions = new MapOptions(
    false,
    true,
    true,
    true,
    true,
    true,
    false,
    false,
    true,
    false,
    false,
    6,
    new LatLng(48, 10),
  )

  private _firebaseConfig = {
    apiKey: "AIzaSyCYwVC7cB92X0IcMWVM7TPM05A2734v9Qc",
    authDomain: "pantagruel-f2f05.firebaseapp.com",
    databaseURL: "https://pantagruel-f2f05-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "pantagruel-f2f05",
    storageBucket: "pantagruel-f2f05.appspot.com",
    messagingSenderId: "150972358346",
    appId: "1:150972358346:web:53dea1f541bded20381e33"
  };
  private readonly _firebaseApp : any
  public readonly firebaseStorage : any
  public readonly firebaseRealtimeDB : any

  constructor(
    private _dataService: DataService,
    private _busService: BusService,
    private _branchService: BranchService,
    public snackBar: MatSnackBar,
    private _http: HttpClient,
    @Inject(PANTAGRUEL_DATA) private _pantagruelData: BehaviorSubject<Pantagruel>,
  ) {
    this._firebaseApp = initializeApp(this._firebaseConfig);
    this.firebaseStorage = getStorage(this._firebaseApp)
    this.firebaseRealtimeDB  = getDatabase(this._firebaseApp)
  }

  /**
   * Initialise the map
   */
  public initMap(): void {
    this.map = L.map('map', {
      center: this.selectedOptions.center,
      zoom: this.selectedOptions.zoom,
      minZoom: 4,
      maxZoom: 13,
    })
    const TILES = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    })
    TILES.addTo(this.map)
  }

  public clearMap() {
    this.map.eachLayer((layer) => {
      layer.remove()
    })
    const TILES = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    })
    TILES.addTo(this.map)
  }

  /**
   * show result of loading data
   * @param content
   */
  public showSnackbar(content: string) {
    this.snackBar.open(content)
  }

  public getAvailableDate() {
    this.isDataLoading$.next(true)

    this._http.get<any>(PANTAGRUEL_API_AVAILABLE_DATES).subscribe({
      next: (data) => {
        this.entsoeAvailableDate = data
      },
      error: (error) => {
        console.warn('There was an error when requestion available date.', error)
      },
    })
  }


  /**
   * Ask the API for default data
   * If it fails, read the local data
   */
  public getData(url: string = PANTAGRUEL_API_DEFAULT_PATH) {
    this.isDataLoading$.next(true)

    this._http.get<Pantagruel>(url).subscribe({
      next: (data) => {
        const formattedPantagrualData = this._getFormattedPantagruelData(data)

        this._pantagruelData.next(formattedPantagrualData)
        this.drawOnMap(this.selectedOptions)
        this.isDataLoading$.next(false)

        if (this.scenarioMode){
          if (this.scenarioMode && url === PANTAGRUEL_API_DEFAULT_PATH){
            this.showSnackbar("This scenario doesn't exist")
            this.scenarioMode = false
          } else {
            this.showSnackbar("Work with data from scenario")
          }
        }else{
          this.showSnackbar("Work with API data (GET) from " + data.date.day + '/' + data.date.month + '/' + data.date.year + ' (DD/MM/YYYY) ' + data.date.hour + ':00')
          this.originalData = structuredClone(formattedPantagrualData)
          this.lastResultData = structuredClone(formattedPantagrualData)
        }
      },
      error: (error) => {
        this.handleError(error)
      },
    })
  }

  public getProvidedData(url: string) {
    this.isDataLoading$.next(true)

    this._http.get<Pantagruel>(url).subscribe({
      next: (data) => {
        const formattedPantagrualData = this._getFormattedPantagruelData(data)

        this._pantagruelData.next(formattedPantagrualData)
        this.showSnackbar("Work with data from scenario")

        this.drawOnMap(this.selectedOptions) //ToDo: get passed
        this.isDataLoading$.next(false)
      },
      error: (error) => {
        this.handleError(error)
      },
    })
  }

  /**
   * POST the data edited to the API url in parameter
   * and read returned data
   * If it fails, read default data
   * @param date after selection
   * @param data global Pantagruel data
   */
  public askDataDateTime(date: any, data: Pantagruel = this._pantagruelData.getValue()) {
    this.isDataLoading$.next(true)
    this.showSnackbar('Requesting API...')

    data.date = date

    this._http.post<Pantagruel>(PANTAGRUEL_API_DATETIME_PATH, data).subscribe({
      next: (data: Pantagruel) => {
        const formattedPantagrualData = this._getFormattedPantagruelData(data)
        this._pantagruelData.next(formattedPantagrualData)

        this.drawOnMap(this.selectedOptions)
        this.isDataLoading$.next(false)

        this.originalData = structuredClone(formattedPantagrualData)
        this.lastResultData = structuredClone(formattedPantagrualData)

        this.showSnackbar(
          'SUCCESS with API : data from ' +
            data.date.day +
            '/' +
            data.date.month +
            '/' +
            data.date.year +
            ' (DD/MM/YYYY) ' +
            data.date.hour +
            ':00',
        )
      },
      error: (error) => {
        this.handleError(error)
      },
    })
  }

  public askDataPF(data: Pantagruel = this._pantagruelData.getValue()) {
    this.isDataLoading$.next(true)
    this.showSnackbar('Requesting API...')

    this._http.post<Pantagruel>(PANTAGRUEL_API_DC_PF_PATH, data).subscribe({
      next: (data) => {
        this.showSnackbar(
          'SUCCESS with API : EDITED data from ' +
            data.date.day +
            '/' +
            data.date.month +
            '/' +
            data.date.year +
            ' (DD/MM/YYYY) ' +
            data.date.hour +
            ':00',
        )

        const formattedPantagrualData = this._getFormattedPantagruelData(data)
        this._pantagruelData.next(formattedPantagrualData)

        this.drawOnMap(this.selectedOptions)
        this.lastResultData = structuredClone(formattedPantagrualData)

        this.isDataLoading$.next(false)
      },
      error: (error) => {
        this.handleError(error)
      },
    })
  }

  public resetData() {
    this._pantagruelData.next(this.originalData)
    this.drawOnMap(this.selectedOptions)

    this.isDataLoading$.next(false)
  }

  private handleError(error: any) {
    console.warn('There was an ERROR with POST request', error)

    if (error.status == 422) {
      this.showSnackbar('Error ' + error.status + ' : data not valid')
      this.resetData()
    } else if (error.status == 500) {
      this.showSnackbar(
        'Error ' + error.status + ' :  model has no results. LAST RESULT data are displayed',
      )
      this._pantagruelData.next(this.lastResultData)
    } else if (error.status == 0) {
      if (this._pantagruelData.getValue() == null) {
        this.showSnackbar(
          'Error ' +
            error.status +
            ' :  the API could not be accessed. The LOCAL data are displayed',
        )

        this._http.get<Pantagruel>(PANTAGRUEL_LOCAL_PATH).subscribe((data) => {
          const formattedPantagrualData = this._getFormattedPantagruelData(data)
          this._pantagruelData.next(formattedPantagrualData)

          this.originalData = structuredClone(formattedPantagrualData)
          this.lastResultData = structuredClone(formattedPantagrualData)

          this.drawOnMap(this.selectedOptions)
          this.isDataLoading$.next(false)
        })

        return
      } else {
        this.showSnackbar(
          'Error ' +
            error.status +
            ' :  the API could not be accessed. LAST LOADED data are displayed',
        )
        this._pantagruelData.next(this.lastResultData)
      }
    } else {
      this.showSnackbar('Error with data send: ' + error.statusText + ' (' + error.status + ')')
      this.isDataLoading$.next(false)
      return
    }

    this.drawOnMap(this.selectedOptions)
    this.isDataLoading$.next(false)
  }

  /**
   * Complete data sata with value use in display
   * branch: loadInjected, totalPowerMW, losses, from bus coordinates, to bus coordinates
   * gen: bus coordinates
   * load: bus coordinates, bus population
   */
  private _getFormattedPantagruelData(pantagruelData: Pantagruel): Pantagruel {
    // WARNING lat long reverse
    Object.keys(pantagruelData.gen).forEach((g) => {
      pantagruelData.gen[g].coord = [
        pantagruelData.bus[pantagruelData.gen[g].gen_bus].coord[1],
        pantagruelData.bus[pantagruelData.gen[g].gen_bus].coord[0],
      ]
      pantagruelData.gen[g].produceMW =
        Math.round((pantagruelData.gen[g].pg * pantagruelData.baseMVA + Number.EPSILON) * 100) / 100
      pantagruelData.gen[g].newProduceMW =
        Math.round((pantagruelData.gen[g].pg * pantagruelData.baseMVA + Number.EPSILON) * 100) / 100
      pantagruelData.gen[g].maxMW =
        Math.round((pantagruelData.gen[g].pmax * pantagruelData.baseMVA + Number.EPSILON) * 100) /
        100
      switch (pantagruelData.gen[g].category) {
        case 'C': {
          pantagruelData.gen[g].categoryText = 'Coal'
          break
        }
        case 'N': {
          pantagruelData.gen[g].categoryText = 'Nuclear'
          break
        }
        case 'F': {
          pantagruelData.gen[g].categoryText = 'Fossil oil'
          break
        }
        case 'O': {
          pantagruelData.gen[g].categoryText = 'Other'
          break
        }
        case 'G': {
          pantagruelData.gen[g].categoryText = 'Gas'
          break
        }
        case 'H': {
          pantagruelData.gen[g].categoryText = 'Hydro'
          break
        }
        case 'R': {
          pantagruelData.gen[g].categoryText = 'Renewables'
          break
        }
        case 'X': {
          pantagruelData.gen[g].categoryText = 'Unknown'
          break
        }
        default: {
          pantagruelData.gen[g].categoryText = 'UNKNOWN'
          break
        }
      }
    })

    Object.keys(pantagruelData.load).forEach((l) => {
      //  WARNING lat long reverse
      pantagruelData.load[l].coord = [
        pantagruelData.bus[pantagruelData.load[l].load_bus].coord[1],
        pantagruelData.bus[pantagruelData.load[l].load_bus].coord[0],
      ]
      pantagruelData.load[l].pop = Math.round(
        pantagruelData.bus[pantagruelData.load[l].load_bus].population,
      )
      pantagruelData.load[l].consumeMW =
        Math.round((pantagruelData.load[l].pd * pantagruelData.baseMVA + Number.EPSILON) * 100) /
        100
    })

    Object.keys(pantagruelData.bus).forEach((b) => {
      pantagruelData.bus[b].loads = []
      pantagruelData.bus[b].gens = []
      Object.keys(pantagruelData.load).forEach((l) => {
        if (pantagruelData.load[l].load_bus == pantagruelData.bus[b].index) {
          pantagruelData.bus[b].loads.push(pantagruelData.load[l])
        }
      })
      Object.keys(pantagruelData.gen).forEach((g) => {
        if (pantagruelData.gen[g].gen_bus == pantagruelData.bus[b].index) {
          pantagruelData.bus[b].gens.push(pantagruelData.gen[g])
        }
      })
    })

    Object.keys(pantagruelData.branch).forEach((br) => {
      pantagruelData.branch[br].loadInjected = Math.round(
        (Math.abs(pantagruelData.branch[br].pf) / pantagruelData.branch[br].rate_a +
          Number.EPSILON) *
          100,
      )
      pantagruelData.branch[br].oldLoadInjected = Math.round(
        (Math.abs(pantagruelData.branch[br].pf) / pantagruelData.branch[br].rate_a +
          Number.EPSILON) *
          100,
      )
      pantagruelData.branch[br].totalPowerMW =
        Math.round(
          (Math.abs(pantagruelData.branch[br].pf) * pantagruelData.baseMVA + Number.EPSILON) * 100,
        ) / 100
      pantagruelData.branch[br].oldTotalPowerMW =
        Math.round(
          (Math.abs(pantagruelData.branch[br].pf) * pantagruelData.baseMVA + Number.EPSILON) * 100,
        ) / 100
      pantagruelData.branch[br].thermalRatingMW =
        Math.round(
          (Math.abs(pantagruelData.branch[br].rate_a) * pantagruelData.baseMVA + Number.EPSILON) *
            100,
        ) / 100
      pantagruelData.branch[br].losses =
        Math.round(
          Math.abs(
            (Math.abs(pantagruelData.branch[br].pf) - Math.abs(pantagruelData.branch[br].pt)) *
              pantagruelData.baseMVA +
              Number.EPSILON,
          ) * 100,
        ) / 100
      pantagruelData.branch[br].fromBus = pantagruelData.bus[pantagruelData.branch[br].f_bus]
      pantagruelData.branch[br].toBus = pantagruelData.bus[pantagruelData.branch[br].t_bus]
    })
    this._dataService.setConstOfDataSet(pantagruelData)

    return pantagruelData
  }

  public initOptions() {
    let optionLs = localStorage.getItem('Display options')
    if (optionLs) {
      this.userOptions = JSON.parse(optionLs!)
      this.selectedOptions = JSON.parse(optionLs!)
    } else {
      this.selectedOptions = Object.assign({}, this.DEFAULT_OPTIONS)
    }
  }

  /**
   * Prepare and display data on the map
   */
  public drawOnMap(option: MapOptions) {
    const pantagruelData = this._pantagruelData.getValue()

    this.map.closePopup()
    this.clearMap()
    if (option.showBranch)
      this._branchService.drawBranch(
        this.map,
        pantagruelData,
        option.showBranchColor,
        option.showBranchWidth,
      )
    if (option.showTransformer)
      this._branchService.drawTransformer(this.map, pantagruelData, option.showTransColor)
    if (option.showLoad) this._busService.drawLoad(this.map, pantagruelData, option.showLoadSize)
    if (option.showGen)
      this._busService.drawGen(
        this.map,
        pantagruelData,
        option.showGenIcon,
        option.showGenSize,
        option.showGenColor,
      )
    this._busService.drawBus(this.map, pantagruelData)
  }
}
