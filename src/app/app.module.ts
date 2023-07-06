import { HttpClientModule } from '@angular/common/http'
import { Injector, NgModule } from '@angular/core'
import { createCustomElement } from '@angular/elements'
import { MAT_SNACK_BAR_DEFAULT_OPTIONS, MatSnackBarModule } from '@angular/material/snack-bar'
import { BrowserModule } from '@angular/platform-browser'
import { BrowserAnimationsModule } from '@angular/platform-browser/animations'
import { RouterModule } from '@angular/router'
import { BehaviorSubject } from 'rxjs'
import { AppComponent } from './app.component'
import { BranchInfoComponent } from './branch-info/branch-info.component'
import { BusInfoComponent } from './bus-info/bus-info.component'
import { ContainerComponent } from './container/container.component'
import { PANTAGRUEL_DATA } from './core/core.const'
import {MatFormFieldModule} from "@angular/material/form-field"
import {MatDialogModule} from "@angular/material/dialog";

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    RouterModule.forRoot([
      {path: '', component: AppComponent},
      {path: '**', redirectTo: '/'},
    ]),
    HttpClientModule,
    BrowserAnimationsModule,
    ContainerComponent,
    MatSnackBarModule,
    MatFormFieldModule,
    MatDialogModule
  ],
  bootstrap: [AppComponent],
  providers: [
    { provide: PANTAGRUEL_DATA, useValue: new BehaviorSubject(null) },
    { provide: MAT_SNACK_BAR_DEFAULT_OPTIONS, useValue: { duration: 2500 } },
  ],
})
export class AppModule {
  constructor(injector: Injector) {
    const BUS_INFO_ELEMENT = createCustomElement(BusInfoComponent, {
      injector,
    })
    customElements.define('businfo-element', BUS_INFO_ELEMENT)

    const BRANCH_INFO_ELEMENT = createCustomElement(BranchInfoComponent, {
      injector,
    })
    customElements.define('branchinfo-element', BRANCH_INFO_ELEMENT)
  }
}
