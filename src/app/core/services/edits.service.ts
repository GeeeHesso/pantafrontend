import { Injectable } from '@angular/core'
import { Branch } from '../models/branch.model'
import { MapService } from './map.service'

/**
 * Manage the edits sidenav and the edition of branches/transformateur
 */
@Injectable({ providedIn: 'root' })
export class EditsService {
  public editMode: boolean = false
  public editionMade: boolean = false
  public sidenavOpened: String = 'none'

  constructor(public mapService: MapService) {}

  /**
   * Cancel edition:
   * boolean value change, map is reset and panel close
   */
  public cancelEdit(): void  {
    this.editMode = false
    this.editionMade = false

    this.mapService.resetData()
    const editsSidenav: HTMLElement = document.getElementById('btnEditsSidenav') as HTMLElement
    this.mapService.dataService.editedBus$.next([])
    this.mapService.dataService.resetTotal()

    editsSidenav.click()
  }

  public handleEditMode(): void  {
    this.editMode = true
    this.handleSidenavInEditMode()
  }

  public handleSidenavInEditMode(): void  {
    this.sidenavOpened = 'editsmade'
    const editsSidenav: HTMLElement = document.getElementById('btnEditsSidenav') as HTMLElement
    editsSidenav.click()
  }

  public toggleBranch(branch: Branch, e: boolean): void {
    const branchStatus = e ? 1 : 0
    if (branchStatus != branch.br_status) {
      this.handleSidenavInEditMode()
      this.editionMade = true


    }
    if (branchStatus) {
      branch.br_status = 1
      branch.loadInjected = branch.oldLoadInjected
      branch.totalPowerMW = branch.oldTotalPowerMW
    } else {
      branch.br_status = 0
      branch.loadInjected = 0
      branch.totalPowerMW = 0
    }

    if (branchStatus !== branch.originalStatus) {
      const editedBus = this.mapService.dataService.editedBus$.getValue();
      let fromAlreadyEdited = false
      let toAlreadyEdited = false
      editedBus.forEach((b) => {
        if (b.index == branch.f_bus) {
          fromAlreadyEdited = true
        }
        if (b.index == branch.t_bus) {
          toAlreadyEdited = true
        }
      })
      if (!fromAlreadyEdited) {
        editedBus.push(branch.fromBus)
        this.mapService.dataService.editedBus$.next(editedBus)
      }
      if (!toAlreadyEdited) {
        editedBus.push(branch.toBus)
        this.mapService.dataService.editedBus$.next(editedBus)
      }

    } else {
      if (this.mapService.dataService.isSameAsOriginal(branch.t_bus)){
        const editedBus = this.mapService.dataService.editedBus$.getValue()
        editedBus.forEach((b,i)=>{
          if (b.index == branch.t_bus){
            editedBus.splice(i,1)
          }
        })
        this.mapService.dataService.editedBus$.next(editedBus)
      }
      if (this.mapService.dataService.isSameAsOriginal(branch.f_bus)){
        const editedBus = this.mapService.dataService.editedBus$.getValue()
        editedBus.forEach((b,i)=>{
          if (b.index == branch.f_bus){
            editedBus.splice(i,1)
          }
        })
        this.mapService.dataService.editedBus$.next(editedBus)
      }
    }

  }
}
