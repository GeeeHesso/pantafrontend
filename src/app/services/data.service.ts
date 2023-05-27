import {Bus} from "../models/bus.model";
import {Gen} from "../models/gen.model";
import {Branch} from "../models/branch.model";
import {Observable} from "rxjs";
import {HttpClient} from "@angular/common/http";
import {Injectable} from "@angular/core";

@Injectable({
  providedIn: 'root',
})
export class DataService {

  constructor(private http: HttpClient) {}

  public getJSON(path: string): Observable<any> {
    return this.http.get(path)
  }

  public getMaxPopulation(buses: {[key: string]: Bus }) {
    let max: number = 0;
    Object.keys(buses).forEach((b) => {
      if (max < buses[b].population) {
        max = buses[b].population
      }
    })
    return max;
  }

  public getMaxProduction(gens: { [key: string]: Gen }) {
    let max: number = 0;
    Object.keys(gens).forEach((b) => {
      if (max < gens[b].pmax) {
        max = gens[b].pmax;
        //console.log("new max: " + max)
      }
    })
    return max;
  }

  public getMaxPf(branches: { [key: string]: Branch }) {
    let max: number = 0;
    Object.keys(branches).forEach((b) => {
      if (max < Math.abs(branches[b].pf) / branches[b].rate_a) {
        max = Math.abs(branches[b].pf) / branches[b].rate_a
        //console.log("new max " + max)
      }
    })
    return max;
  }

  public getMinPf(branches: {[key: string]: Branch }) {
    let min: number = 17;
    Object.keys(branches).forEach((b) => {
      if (min > Math.abs(branches[b].pf) / branches[b].rate_a) {
        min = Math.abs(branches[b].pf / branches[b].rate_a);
        //console.log("new min " + min)
      }
    })
    return min
  }

}
