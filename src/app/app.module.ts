import { HttpClientModule } from '@angular/common/http';
import { Injector, NgModule } from '@angular/core';
import { createCustomElement } from '@angular/elements';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AppComponent } from './app.component';
import { BusinfoComponent } from './businfo/businfo.component';
import { ContainerComponent } from './container/container.component';
import { ContainerService } from './services/container.service';
import {BranchinfoComponent} from "./branchinfo/branchinfo.component";
import {MAT_SNACK_BAR_DEFAULT_OPTIONS, MatSnackBarModule} from "@angular/material/snack-bar";
import { RouterModule } from '@angular/router';

@NgModule({
    declarations: [AppComponent],
    imports: [
        BrowserModule,
        RouterModule.forRoot([
          {path: 'map', component: AppComponent},
          {path: '**', redirectTo: '/map',}
        ]),
        HttpClientModule,
        BrowserAnimationsModule,
        ContainerComponent,
        MatSnackBarModule,
    ],

    bootstrap: [AppComponent],
    providers: [ContainerService, {provide: MAT_SNACK_BAR_DEFAULT_OPTIONS, useValue: {duration: 2500}}],
})
export class AppModule {
  constructor(private injector: Injector) {
    const BUS_INFO_ELEMENT = createCustomElement(BusinfoComponent, { injector });
    customElements.define('businfo-element', BUS_INFO_ELEMENT);

    const BRANCH_INFO_ELEMENT = createCustomElement(BranchinfoComponent, { injector });
    customElements.define('branchinfo-element', BRANCH_INFO_ELEMENT);
  }
}
