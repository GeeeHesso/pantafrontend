import { Directive } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import {MapService} from "./map.service";

@Directive()
export class ContainerService {
  isSidebarOpen$: BehaviorSubject<boolean> = new BehaviorSubject(false);
  public editMode: boolean = false;

  constructor(public mapService: MapService) {
  }

  public cancelEdit(){
    this.handleEditMode()
    this.mapService.clearMap()
    this.mapService.pantagruelData = JSON.parse(JSON.stringify(this.mapService.originalData))
    this.mapService.drawOnMap(this.mapService.selectedOptions)
  }

  public handleEditMode(){
    this.editMode = !this.editMode;
  }
}
