import { Directive } from '@angular/core';
import {MapService} from "./map.service";

@Directive()
export class ContainerService {
  public editMode: boolean = false;
  public editionMade: boolean = false;
  public drawerOpened: String = "none"
  constructor(public mapService: MapService) {
  }

  public cancelEdit(){
    this.editMode = false
    this.editionMade = false
    this.mapService.pantagruelData = JSON.parse(JSON.stringify(this.mapService.originalData))
    this.mapService.lastResultData = JSON.parse(JSON.stringify(this.mapService.originalData))
    this.mapService.drawOnMap(this.mapService.selectedOptions)
    this.mapService.map.closePopup()
    const editsDrawer: HTMLElement = document.getElementById("btnEditsDrawer") as HTMLElement
    editsDrawer.click()
  }

  public handleEditMode(){
    this.editMode = !this.editMode
    this.handleDrawerInEditMode()
  }

  handleDrawerInEditMode(){
    this.drawerOpened="editsmade"
    const editsDrawer: HTMLElement = document.getElementById("btnEditsDrawer") as HTMLElement
    editsDrawer.click()
  }
}
