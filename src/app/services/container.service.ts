import { Directive } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Directive()
export class containerService {
  isSidebarOpen$: BehaviorSubject<boolean> = new BehaviorSubject(false);
  currentBus$: BehaviorSubject<any> = new BehaviorSubject(null);
}
