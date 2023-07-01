import { Directive } from '@angular/core';
import {MapService} from "./map.service";
import {Gen} from "../models/gen.model";
import {Load} from "../models/load.model";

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

  saveGen(gen: Gen){
    if (gen.newProduceMW > gen.maxMW){
      gen.newProduceMW = gen.maxMW
    }
    if (gen.newProduceMW !== gen.produceMW){
      this.editionMade = true;
      gen.produceMW = gen.newProduceMW
      gen.pg = gen.newProduceMW / this.mapService.pantagruelData.baseMVA
      this.handleDrawerInEditMode()
    }
  }

  saveLoad(load: Load){
    if (load.newConsumeMW > 1000){
      load.newConsumeMW = 1000
    }
    if (load.newConsumeMW !== load.consumeMW){
      this.editionMade = true
      load.consumeMW = load.newConsumeMW
      load.pd = load.newConsumeMW / this.mapService.pantagruelData.baseMVA
      this.handleDrawerInEditMode()
    }
  }
}
