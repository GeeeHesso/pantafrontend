import {Inject, Injectable} from '@angular/core'
import { BehaviorSubject } from 'rxjs'
import { Branch } from '../models/branch.model'
import { Bus } from '../models/bus.model'
import { Gen } from '../models/gen.model'
import { Pantagruel } from '../models/pantagruel'
import {PANTAGRUEL_DATA} from "../core.const";
import {Load} from "../models/load.model";

/**
 * Data Service is called by map Service
 * to calculate min and max of the current data set
 * and construct a date with value of current data set
 */
@Injectable({
  providedIn: 'root',
})
export class DataService {
  public BUS_MAX_POP!: number
  public BUS_MIN_POP!: number
  public GEN_MAX_MAX_PROD!: number // the higher value of field max prod of gen
  public GEN_MIN_MAX_PROD!: number // the lowest value of field max prod of gen
  public BRANCH_MIN_P_MW!: number
  public BRANCH_MAX_P_MW!: number
  public TOTAL_PROD!: number
  public TOTAL_CONS!: number
  public BASE_MVA!: number
  public editedTotalProd$: BehaviorSubject<number> = new BehaviorSubject(0)
  public editedTotalCons$: BehaviorSubject<number> = new BehaviorSubject(0)
  public editedProdMinusEditedCons$: BehaviorSubject<number> = new BehaviorSubject(0)
  public currentDateTime$: BehaviorSubject<Date> = new BehaviorSubject(new Date())
  public editedBus$: BehaviorSubject<Bus[]> = new BehaviorSubject<Bus[]>([])

  constructor(
    @Inject(PANTAGRUEL_DATA) protected _pantagruelData: BehaviorSubject<Pantagruel>
  ) {}

  /**
   * Calculate the constante of a Pantagruel data set
   * @param data Pantagruel received file
   */
  public setConstOfDataSet(data: Pantagruel): void {
    let dateTime = new Date(data.date.year, data.date.month - 1, data.date.day, data.date.hour)
    this.currentDateTime$.next(dateTime)
    this.BUS_MAX_POP = this._setBusMaxPopulation(data.bus)
    this.BUS_MIN_POP = this._setBusMinPopulation(data.bus)
    this.GEN_MAX_MAX_PROD = this._setGenMaxOfMaxProduction(data.gen)
    this.GEN_MIN_MAX_PROD = this._setGenMinOfMaxProduction(data.gen)
    this.BRANCH_MAX_P_MW = this._setBranchMaxPf(data.branch)
    this.BRANCH_MIN_P_MW = this._setBranchMinPf(data.branch)
    this.BASE_MVA = data.baseMVA
    this.setTotalProdCons(data)
  }

  private setTotalProdCons(data: Pantagruel): void {
    this.TOTAL_PROD = this._getTotalProduction(data.gen)
    this.TOTAL_CONS = this._getTotalConsumption(data.load)
    this.editedTotalProd$.next(Math.round((this.TOTAL_PROD+ Number.EPSILON) * 100) / 100)
    this.editedTotalCons$.next(Math.round((this.TOTAL_CONS+ Number.EPSILON) * 100) / 100)
  }

  public resetTotal(){
    this.editedTotalProd$.next(this.TOTAL_PROD)
    this.editedTotalCons$.next(this.TOTAL_CONS)
  }

  private _getTotalProduction(gens: { [key: string]: Gen }): number {
    let total: number = 0
    Object.keys(gens).forEach((b) => {
        total = total + gens[b].pg
    })
    return total * this.BASE_MVA
  }

  private _getTotalConsumption(loads: { [key: string]: Load }): number {
    let total: number = 0
    Object.keys(loads).forEach((l) => {
      total = total + loads[l].pd
    })
    return total * this.BASE_MVA
  }

  /**
   * Find the max population value of buses
   * @param buses
   * @private
   */
  private _setBusMaxPopulation(buses: { [key: string]: Bus }): number {
    let max: number = 0
    Object.keys(buses).forEach((b) => {
      if (max < buses[b].population) {
        max = buses[b].population
      }
    })
    return Math.round(max)
  }

  /**
   * Find the min population value of buses
   * @param buses
   * @private
   */
  private _setBusMinPopulation(buses: { [key: string]: Bus }): number {
    let min: number = this.BUS_MAX_POP
    Object.keys(buses).forEach((b) => {
      if (min > buses[b].population) {
        min = buses[b].population
      }
    })
    return Math.round(min)
  }

  /**
   * Find the highest value among the maximum production of the generators
   * @param gens
   * @private
   */
  private _setGenMaxOfMaxProduction(gens: { [key: string]: Gen }): number{
    let max: number = 0
    Object.keys(gens).forEach((b) => {
      if (max < gens[b].maxMW) {
        max = gens[b].maxMW
      }
    })
    return max
  }

  /**
   * Find the smallest value among the maximum production of the generators
   * @param gens
   * @private
   */
  private _setGenMinOfMaxProduction(gens: { [key: string]: Gen }): number {
    let min: number = this.GEN_MAX_MAX_PROD
    Object.keys(gens).forEach((b) => {
      if (min > gens[b].maxMW) {
        min = gens[b].maxMW
      }
    })
    return min
  }

  /**
   * Find the highest value among the thermal limits of the lines
   * @param branches
   * @private
   */
  private _setBranchMaxPf(branches: { [key: string]: Branch }): number {
    let max: number = 0
    Object.keys(branches).forEach((b) => {
      if (max < branches[b].thermalRatingMW) {
        max = branches[b].thermalRatingMW
      }
    })
    return Math.round(max)
  }

  /**
   * Find the smallest value among the thermal limits of the lines
   * @param branches
   * @private
   */
  private _setBranchMinPf(branches: { [key: string]: Branch }): number {
    let min: number = this.BRANCH_MAX_P_MW
    Object.keys(branches).forEach((b) => {
      if (min > branches[b].thermalRatingMW) {
        min = branches[b].thermalRatingMW
      }
    })
    return Math.round(min)
  }


  /**
   * Return if false if one element attached to the given bus has been edited
   * @param indexBus
   */
  public isSameAsOriginal(indexBus: number): boolean{
    const editedBus = this.editedBus$.getValue()
    let isSameAsOriginal = true

    // Get all branch (line, transfo) connect to the bus
    const transformers: Branch[] = []
    const data = this._pantagruelData.getValue()
    Object.keys(data.branch).forEach((br) => {
        if (indexBus == data.branch[br].f_bus || indexBus == data.branch[br].t_bus) {
          transformers.push(data.branch[br])
        }
    })

    editedBus.forEach((b)=>{
      if (b.index == indexBus){
        b.gens.forEach((g)=>{
          if (g.originalProduceMW != g.newProduceMW){
            isSameAsOriginal = false
          }
        })
        b.loads.forEach((l)=>{
          if (l.originalConsumeMW != l.newConsumeMW){
            isSameAsOriginal = false
          }
        })
        transformers.forEach((t)=>{
          if (t.originalStatus != t.br_status){
            isSameAsOriginal = false
          }
        })
      }
    })
    return isSameAsOriginal
  }
}
