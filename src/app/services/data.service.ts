import {Bus} from "../models/bus.model";
import {Gen} from "../models/gen.model";
import {Branch} from "../models/branch.model";
import {BehaviorSubject, Observable} from "rxjs";
import {HttpClient} from "@angular/common/http";
import {Injectable} from "@angular/core";
import {Pantagruel} from "../models/pantagruel";
@Injectable({
  providedIn: 'root',
})
export class DataService {
  public BASE_MVA! : number
  public BUS_MAX_POP! : number
  public BUS_MIN_POP! : number
  public GEN_MAX_PROD! : number
  public GEN_MIN_PROD! : number
  public BRANCH_MIN_PF! : number
  public BRANCH_MAX_PF! : number
  public currentDateTime$: BehaviorSubject<Date> = new BehaviorSubject(new Date())

  constructor(private _http: HttpClient) {
  }
  /**
   * Ask a json file with the path in parameter (API or local)
   * @param path
   */
  public getJSON(path: string): Observable<any> {
    return this._http.get<Pantagruel>(path)
  }

  /**
   * POST request to API
   * @param url of the request
   * @param json the edited grid
   */
  public postAPI(url: string, json: any): Observable<any> {
    return this._http.post<Pantagruel>(url, json)
    //TODO: catch error
      /*.pipe(
        catchError(this.handleError('postDateTime', hero))
      );*/
  }

  /**
   * Calculate the constante of a Pantagruel data set
   * @param data Pantagruel received file
   */
  public setConstOfDataSet(data: Pantagruel){
    let dateTime = new Date(data.date.year, data.date.month-1, data.date.day, data.date.hour);
    this.currentDateTime$.next(dateTime)
    this._setBaseMVA(data)
    this._setBusMaxPopulation(data.bus)
    this._setBusMinPopulation(data.bus)
    this._setGenMaxProduction(data.gen)
    this._setGenMinProduction(data.gen)
    this._setBranchMaxPf(data.branch)
    this._setBranchMinPf(data.branch)
  }

  private _setBaseMVA(pantagruel: Pantagruel){
    this.BASE_MVA = pantagruel.baseMVA;
  }

  /**
   * Find the max population value of buses
   * @param buses
   * @private
   */
  private _setBusMaxPopulation(buses: {[key: string]: Bus }) {
    let max: number = 0;
    Object.keys(buses).forEach((b) => {
      if (max < buses[b].population) {
        max = buses[b].population
      }
    })
    this.BUS_MAX_POP = Math.round(max)
  }

  /**
   * Find the min population value of buses
   * @param buses
   * @private
   */
  private _setBusMinPopulation(buses: {[key: string]: Bus }) {
    let min: number = this.BUS_MAX_POP;
    Object.keys(buses).forEach((b) => {
      if (min > buses[b].population) {
        min = buses[b].population
      }
    })
    this.BUS_MIN_POP = Math.round(min)
  }

  /**
   * Find the max production value of gens
   * @param gens
   * @private
   */
  private _setGenMaxProduction(gens: { [key: string]: Gen }) {
    let max: number = 0;
    Object.keys(gens).forEach((b) => {
      if (max < gens[b].pmax) {
        max = gens[b].pmax;
        //console.log("new max: " + max)
      }
    })
    this.GEN_MAX_PROD = max * this.BASE_MVA
  }

  /**
   * Find the max production value of gens
   * @param gens
   * @private
   */
  private _setGenMinProduction(gens: { [key: string]: Gen }) {
    let min: number = this.GEN_MAX_PROD;
    Object.keys(gens).forEach((b) => {
      if (min > gens[b].pmax) {
        min = gens[b].pmax;
        //console.log("new min: " + min)
      }
    })
    this.GEN_MIN_PROD = min * this.BASE_MVA
  }

  /**
   * Find the max power of branches
   * @param branches
   * @private
   */
  private _setBranchMaxPf(branches: { [key: string]: Branch }) {
    let max: number = 0;
    Object.keys(branches).forEach((b) => {
      if (max < Math.abs(branches[b].pf) * branches[b].rate_a) {
        max = Math.abs(branches[b].pf) * branches[b].rate_a
        console.log("new max " + max)
      }
    })
    this.BRANCH_MAX_PF = Math.round(max)
  }

  /**
   * Find the min power of branches
   * @param branches
   * @private
   */
  private _setBranchMinPf(branches: {[key: string]: Branch }) {
    let min: number = this.BRANCH_MAX_PF;
    Object.keys(branches).forEach((b) => {
      if (min > Math.abs(branches[b].pf) * branches[b].rate_a) {
        min = Math.abs(branches[b].pf * branches[b].rate_a);
        console.log("new min " + min)
      }
    })
    this.BRANCH_MIN_PF = Math.round(min)
  }
}
