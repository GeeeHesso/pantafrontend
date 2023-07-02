import {Injectable} from "@angular/core";
import * as L from "leaflet";
import {BusService} from "./bus.service";
import {BranchService} from "./branch.service";
import {Pantagruel} from "../models/pantagruel";
import {
  PANTAGRUEL_API_AVAILABLE_DATES,
  PANTAGRUEL_API_DATETIME_PATH, PANTAGRUEL_API_DC_PF_PATH,
  PANTAGRUEL_API_DEFAULT_PATH,
  PANTAGRUEL_LOCAL_PATH
} from "../global";
import {DataService} from "./data.service";
import {BehaviorSubject} from "rxjs";
import {MatSnackBar} from "@angular/material/snack-bar";
import {MapOptions} from "../models/options.model";
import {LatLng} from "leaflet";

@Injectable({
  providedIn: 'root',
})
export class MapService {
  public map!: L.Map;
  public pantagruelData!: Pantagruel;
  public entsoeAvailableDate!: [Date];
  public originalData!: Pantagruel;
  public lastResultData!: Pantagruel;
  public isDataLoading$: BehaviorSubject<boolean> = new BehaviorSubject(true);
  public DEFAULT_OPTIONS: MapOptions = new MapOptions(false, true, true, true, true, true, false, false, true, false, false, 6, new LatLng(48,10))
  public userOptions!: MapOptions
  public selectedOptions:MapOptions = new MapOptions(false, true, true, true, true, true, false, false, true, false, false, 6, new LatLng(48,10))
  private subscription!: any

  constructor(private _dataService: DataService,
              private _busService: BusService,
              private _branchService: BranchService,
              private snackBar: MatSnackBar) {
  }

  /**
   * Initialise the map
   */
  public initMap(): void {
    this.getAvailableDate()
    this._initOptions()
    this.map = L.map('map', {
      center: this.selectedOptions.center,
      zoom: this.selectedOptions.zoom,
      minZoom: 4,
      maxZoom: 13
    });
    const TILES = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution:
          '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }
    );
    TILES.addTo(this.map);
  }

  public clearMap() {
    this.map.eachLayer((layer) => {
      layer.remove();
    });
    const TILES = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution:
          '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }
    );
    TILES.addTo(this.map);
  }

  /**
   * show result of loading data
   * @param content
   */
  public showSnackbar(content: string) {
    this.snackBar.open(content);
  }

  public getAvailableDate() {
    this.isDataLoading$.next(true)
    this.subscription = this._dataService.getJSON(PANTAGRUEL_API_AVAILABLE_DATES).subscribe({
      next: (data) => {
        this.entsoeAvailableDate = data
      },
      error: (error) => {
        console.warn(
          'There was an error when requestion available date.',
          error
        )
      },
    })
  }

  /**
   * Ask the API for default data
   * If it fails, read the local data
   */
  public getDefaultData() {
    this.isDataLoading$.next(true)
    this.subscription = this._dataService.getJSON(PANTAGRUEL_API_DEFAULT_PATH).subscribe({
      next: (data) => {
        this.pantagruelData = data
        //this.showSnackbar("Work with API data (GET) from " + data.date.day + '/' + data.date.month + '/' + data.date.year + ' (DD/MM/YYYY) ' + data.date.hour + ':00')
        this._prepareData()
        this.drawOnMap(this.selectedOptions)
        this.isDataLoading$.next(false)
        this.originalData = JSON.parse(JSON.stringify(this.pantagruelData))
        this.lastResultData = JSON.parse(JSON.stringify(this.pantagruelData))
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
   * @param data
   */
  public askDataDateTime(data: Pantagruel) {
    this.isDataLoading$.next(true)
    this.showSnackbar("Requesting API...")
    if (this.subscription) {
      this.subscription.unsubscribe()
    }
    this.subscription = this._dataService.postAPI(PANTAGRUEL_API_DATETIME_PATH, data).subscribe({
      next: (data) => {
        this.pantagruelData = data
        this._prepareData()
        this.drawOnMap(this.selectedOptions)
        this.isDataLoading$.next(false)
        this.originalData = JSON.parse(JSON.stringify(this.pantagruelData))
        this.lastResultData = JSON.parse(JSON.stringify(this.pantagruelData))
        this.showSnackbar("SUCCESS with API : data from " + data.date.day + '/' + data.date.month + '/' + data.date.year + ' (DD/MM/YYYY) ' + data.date.hour + ':00')
      },
      error: (error) => {
        this.handleError(error)
      },
    })
  }

  public askDataPF(dataUpdated: Pantagruel) {
    this.isDataLoading$.next(true)
    this.showSnackbar("Requesting API...")
    if (this.subscription) {
      this.subscription.unsubscribe()
    }
    this.subscription = this._dataService.postAPI(PANTAGRUEL_API_DC_PF_PATH, dataUpdated).subscribe({
      next: (data) => {
        this.showSnackbar("SUCCESS with API : EDITED data from " + data.date.day + '/' + data.date.month + '/' + data.date.year + ' (DD/MM/YYYY) ' + data.date.hour + ':00')
        this.pantagruelData = data
        this._prepareData()
        this.drawOnMap(this.selectedOptions)
        this.isDataLoading$.next(false)
        this.lastResultData = JSON.parse(JSON.stringify(this.pantagruelData))
      },
      error: (error) => {
        this.handleError(error)
      },
    })
  }

  public resetData(){
    this.pantagruelData = JSON.parse(JSON.stringify(this.originalData))
    this.drawOnMap(this.selectedOptions)
    this.isDataLoading$.next(false)
    Object.keys(this.pantagruelData.gen).forEach((g) => {
      if (this.pantagruelData.gen[g].index == 293){
        console.log(g)
        console.log(this.pantagruelData.gen[g])
      }
    })
  }

  private handleError(error: any){
    console.warn(
      'There was an ERROR with POST request',
      error
    )
    console.log(error.message)
    if (error.status == 422){
      this.showSnackbar("Error "+error.status+" : data not valid")
      this.resetData()

    } else if (error.status == 500) {
      this.showSnackbar("Error "+error.status+" :  model has no results. LAST RESULT data are displayed")
      this.pantagruelData = JSON.parse(JSON.stringify(this.lastResultData))
      this.drawOnMap(this.selectedOptions)
      this.isDataLoading$.next(false)

    } else if (error.status == 0) {
      if (this.pantagruelData == null){
        this.showSnackbar("Error "+error.status+" :  the API could not be accessed. The LOCAL data are displayed")
        this.subscription = this._dataService.getJSON(PANTAGRUEL_LOCAL_PATH).subscribe((data) => {
          this.pantagruelData = data
          this._prepareData()
          this.drawOnMap(this.selectedOptions)
          this.isDataLoading$.next(false)
          this.originalData = JSON.parse(JSON.stringify(this.pantagruelData))
          this.lastResultData = JSON.parse(JSON.stringify(this.pantagruelData))
        })
      } else {
        this.showSnackbar("Error "+error.status+" :  the API could not be accessed. LAST LOADED data are displayed")
        this.pantagruelData = this.lastResultData
        this.drawOnMap(this.selectedOptions)
        this.isDataLoading$.next(false)
      }
    } else {
      this.showSnackbar("Error with data send: " + error.statusText + " ("+error.status+")")
    }
  }

  /**
   * Complete data sata with value use in display
   * branch: loadInjected, totalPowerMW, losses, from bus coordinates, to bus coordinates
   * gen: bus coordinates
   * load: bus coordinates, bus population
   */
  private _prepareData() {
    //TODO: why lat long reverse ? [1][0]
    Object.keys(this.pantagruelData.gen).forEach((g) => {
      this.pantagruelData.gen[g].coord = [this.pantagruelData.bus[this.pantagruelData.gen[g].gen_bus].coord[1], this.pantagruelData.bus[this.pantagruelData.gen[g].gen_bus].coord[0]];
      this.pantagruelData.gen[g].produceMW = Math.round(((this.pantagruelData.gen[g].pg * this.pantagruelData.baseMVA) + Number.EPSILON) * 100) / 100;
      this.pantagruelData.gen[g].newProduceMW = Math.round(((this.pantagruelData.gen[g].pg * this.pantagruelData.baseMVA) + Number.EPSILON) * 100) / 100;
      this.pantagruelData.gen[g].maxMW = Math.round(((this.pantagruelData.gen[g].pmax * this.pantagruelData.baseMVA) + Number.EPSILON) * 100) / 100;
      switch (this.pantagruelData.gen[g].category) {
        case 'C': {
          this.pantagruelData.gen[g].categoryText = 'Coal'
          break;
        }
        case 'N': {
          this.pantagruelData.gen[g].categoryText = 'Nuclear'
          break;
        }
        case 'F': {
          this.pantagruelData.gen[g].categoryText = 'Fossil oil'
          break;
        }
        case 'O': {
          this.pantagruelData.gen[g].categoryText = 'Other'
          break;
        }
        case 'G': {
          this.pantagruelData.gen[g].categoryText = 'Gas'
          break;
        }
        case 'H': {
          this.pantagruelData.gen[g].categoryText = 'Hydro'
          break;
        }
        case 'R': {
          this.pantagruelData.gen[g].categoryText = 'Renewables'
          break;
        }
        case 'X': {
          this.pantagruelData.gen[g].categoryText = 'Unknown'
          break;
        }
        default: {
          this.pantagruelData.gen[g].categoryText = 'UNKNOWN'
          break;
        }
      }
    })

    Object.keys(this.pantagruelData.load).forEach((l) => {
      this.pantagruelData.load[l].coord = [this.pantagruelData.bus[this.pantagruelData.load[l].load_bus].coord[1], this.pantagruelData.bus[this.pantagruelData.load[l].load_bus].coord[0]];
      this.pantagruelData.load[l].pop = Math.round(this.pantagruelData.bus[this.pantagruelData.load[l].load_bus].population)
      this.pantagruelData.load[l].consumeMW = Math.round(((this.pantagruelData.load[l].pd * this.pantagruelData.baseMVA) + Number.EPSILON) * 100) / 100;

    })

    Object.keys(this.pantagruelData.bus).forEach((b) => {
      this.pantagruelData.bus[b].loads = [];
      this.pantagruelData.bus[b].gens = [];
      Object.keys(this.pantagruelData.load).forEach((l) => {
        if (this.pantagruelData.load[l].load_bus == this.pantagruelData.bus[b].index) {
          this.pantagruelData.bus[b].loads.push(this.pantagruelData.load[l])
        }
      })
      Object.keys(this.pantagruelData.gen).forEach((g) => {
        if (this.pantagruelData.gen[g].gen_bus == this.pantagruelData.bus[b].index) {
          this.pantagruelData.bus[b].gens.push(this.pantagruelData.gen[g])
        }
      })
    })

    Object.keys(this.pantagruelData.branch).forEach(br => {
      this.pantagruelData.branch[br].loadInjected = Math.round(((Math.abs(this.pantagruelData.branch[br].pf) / this.pantagruelData.branch[br].rate_a) + Number.EPSILON) * 100)
      this.pantagruelData.branch[br].oldLoadInjected = Math.round(((Math.abs(this.pantagruelData.branch[br].pf) / this.pantagruelData.branch[br].rate_a) + Number.EPSILON) * 100)
      this.pantagruelData.branch[br].totalPowerMW = Math.round(((Math.abs(this.pantagruelData.branch[br].pf) * this.pantagruelData.baseMVA) + Number.EPSILON) * 100) / 100
      this.pantagruelData.branch[br].oldTotalPowerMW = Math.round(((Math.abs(this.pantagruelData.branch[br].pf) * this.pantagruelData.baseMVA) + Number.EPSILON) * 100) / 100
      this.pantagruelData.branch[br].thermalRatingMW = Math.round(((Math.abs(this.pantagruelData.branch[br].rate_a) * this.pantagruelData.baseMVA) + Number.EPSILON) * 100) / 100
      this.pantagruelData.branch[br].losses = Math.round(Math.abs(((Math.abs(this.pantagruelData.branch[br].pf) - Math.abs(this.pantagruelData.branch[br].pt))*this.pantagruelData.baseMVA) + Number.EPSILON) * 100) / 100
      this.pantagruelData.branch[br].fromBus = this.pantagruelData.bus[this.pantagruelData.branch[br].f_bus]
      this.pantagruelData.branch[br].toBus = this.pantagruelData.bus[this.pantagruelData.branch[br].t_bus]
 })
    this._dataService.setConstOfDataSet(this.pantagruelData)
  }



  private _initOptions() {
    let optionLs = localStorage.getItem('Display options');
    if (optionLs) {
      this.userOptions = JSON.parse(optionLs!);
      this.selectedOptions = JSON.parse(optionLs!);
    } else {
      this.selectedOptions = Object.assign({}, this.DEFAULT_OPTIONS)
    }
  }

  /**
   * Prepare and display data on the map
   */
  public drawOnMap(option: MapOptions) {
    this.map.closePopup()
    this.clearMap()
    if (option.showBranch)
      this._branchService.drawBranch(this.map, this.pantagruelData, option.showBranchColor, option.showBranchWidth)
    if (option.showTransformer)
      this._branchService.drawTransformer(this.map, this.pantagruelData, option.showTransColor)
    if (option.showLoad)
      this._busService.drawLoad(this.map, this.pantagruelData, option.showLoadSize)
    if (option.showGen)
      this._busService.drawGen(this.map, this.pantagruelData, option.showGenIcon, option.showGenSize, option.showGenColor)
    this._busService.drawBus(this.map, this.pantagruelData)
  }
}
