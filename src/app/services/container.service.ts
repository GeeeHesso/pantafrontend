import { Directive } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Directive()
export class ContainerService {
  isSidebarOpen$: BehaviorSubject<boolean> = new BehaviorSubject(false);
  public editMode: boolean = false;

  public handleEditMode(){
    this.editMode = !this.editMode;
  }
}
