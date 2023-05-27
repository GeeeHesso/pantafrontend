import { Directive } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Directive()
export class ContainerService {
  isSidebarOpen$: BehaviorSubject<boolean> = new BehaviorSubject(false);


}
