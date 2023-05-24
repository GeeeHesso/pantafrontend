import {Injector, NgModule} from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { AppComponent } from './app.component';
import { ContainerComponent } from './container/container.component';
import {BrowserAnimationsModule} from "@angular/platform-browser/animations";
import {BusinfoComponent} from "./businfo/businfo.component";
import {createCustomElement} from "@angular/elements";

@NgModule({
  declarations: [
    AppComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    BrowserAnimationsModule,
    ContainerComponent,
    BusinfoComponent,
  ],
  bootstrap: [AppComponent]
})
export class AppModule {
  constructor(private injector: Injector) {
    const BusinfoElement = createCustomElement(BusinfoComponent, {injector});
    customElements.define('businfo-element', BusinfoElement);
  }
}
