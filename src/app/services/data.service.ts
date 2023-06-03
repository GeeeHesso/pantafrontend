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
  public BUS_MAX_POP! : number
  public GEN_MAX_PROD! : number
  public BRANCH_MIN_PF! : number
  public BRANCH_MAX_PF! : number
  public currentDateTime$: BehaviorSubject<Date> = new BehaviorSubject(new Date())


  constructor(private _http: HttpClient) {
  }

  public getJSON(path: string): Observable<any> {
    return this._http.get<Pantagruel>(path)
  }

  public postAPI(url: string, json: any): Observable<any> {
    return this._http.post<Pantagruel>(url, json)
      /*.pipe(
        catchError(this.handleError('postDateTime', hero))
      );*/
  }



  public setConstOfDataSet(data: Pantagruel){
    let dateTime = new Date(data.date.year, data.date.month-1, data.date.day, data.date.hour);
    this.currentDateTime$.next(dateTime)
    this._setBusMaxPopulation(data.bus)
    this._setGenMaxProduction(data.gen)
    this._setBranchMaxPf(data.branch)
    this._setBranchMinPf(data.branch)
  }

  private _setBusMaxPopulation(buses: {[key: string]: Bus }) {
    let max: number = 0;
    Object.keys(buses).forEach((b) => {
      if (max < buses[b].population) {
        max = buses[b].population
      }
    })
    this.BUS_MAX_POP = max
  }

  private _setGenMaxProduction(gens: { [key: string]: Gen }) {
    let max: number = 0;
    Object.keys(gens).forEach((b) => {
      if (max < gens[b].pmax) {
        max = gens[b].pmax;
        //console.log("new max: " + max)
      }
    })
    this.GEN_MAX_PROD = max
  }

  private _setBranchMaxPf(branches: { [key: string]: Branch }) {
    let max: number = 0;
    Object.keys(branches).forEach((b) => {
      if (max < Math.abs(branches[b].pf) / branches[b].rate_a) {
        max = Math.abs(branches[b].pf) / branches[b].rate_a
        //console.log("new max " + max)
      }
    })
    this.BRANCH_MAX_PF = max;
  }

  private _setBranchMinPf(branches: {[key: string]: Branch }) {
    let min: number = 17;
    Object.keys(branches).forEach((b) => {
      if (min > Math.abs(branches[b].pf) / branches[b].rate_a) {
        min = Math.abs(branches[b].pf / branches[b].rate_a);
        //console.log("new min " + min)
      }
    })
    this.BRANCH_MIN_PF = min;
  }
}
