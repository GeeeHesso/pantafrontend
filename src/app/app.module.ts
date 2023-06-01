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
import {MatToolbarModule} from "@angular/material/toolbar";
import {MatIconModule} from "@angular/material/icon";
import {BusService} from "./services/bus.service";
import {BranchService} from "./services/branch.service";
import {DataService} from "./services/data.service";

@NgModule({
    declarations: [AppComponent],
    imports: [
        BrowserModule,
        HttpClientModule,
        BrowserAnimationsModule,
        ContainerComponent,
        BusinfoComponent,
        MatToolbarModule,
        MatIconModule,
    ],
    bootstrap: [AppComponent],
    providers: [ContainerService, BusService, BranchService, DataService],
})
export class AppModule {
  constructor(private injector: Injector) {
    const BUS_INFO_ELEMENT = createCustomElement(BusinfoComponent, { injector });
    customElements.define('businfo-element', BUS_INFO_ELEMENT);

    const BRANCH_INFO_ELEMENT = createCustomElement(BranchinfoComponent, { injector });
    customElements.define('branchinfo-element', BRANCH_INFO_ELEMENT);
  }
}
