import { Directive } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
//TODO: to reimplement when edit on side panel
@Directive()
export class containerService {
  isSidebarOpen$: BehaviorSubject<boolean> = new BehaviorSubject(false);
  info$: BehaviorSubject<any> = new BehaviorSubject(null);
}
