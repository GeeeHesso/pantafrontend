import { Injectable } from '@angular/core'
import { Branch } from '../models/branch.model'
import { MapService } from './map.service'

@Injectable({ providedIn: 'root' })
export class ContainerService {
  public editMode: boolean = false
  public editionMade: boolean = false
  public drawerOpened: String = 'none'

  constructor(public mapService: MapService) {}

  public cancelEdit() {
    this.editMode = false
    this.editionMade = false

    this.mapService.resetData()
    const editsDrawer: HTMLElement = document.getElementById('btnEditsDrawer') as HTMLElement

    editsDrawer.click()
  }

  public handleEditMode() {
    this.editMode = !this.editMode
    this.handleDrawerInEditMode()
  }

  handleDrawerInEditMode() {
    this.drawerOpened = 'editsmade'
    const editsDrawer: HTMLElement = document.getElementById('btnEditsDrawer') as HTMLElement

    editsDrawer.click()
  }

  public toggleBranch(branch: Branch, e: boolean) {
    let branchStatus = e ? 1 : 0
    if (branchStatus != branch.br_status) {
      this.handleDrawerInEditMode()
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
  }
}
