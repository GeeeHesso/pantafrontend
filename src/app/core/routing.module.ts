import { RouterModule, Routes } from "@angular/router";
import { ModuleWithProviders } from "@angular/core";
import {AppComponent} from "../app.component";

const routes: Routes = [
  {path: '', component: AppComponent},
  { path: 'scenarios/:name', component: AppComponent },
  {path: '**', redirectTo: '/'},
];

export const routingModule: ModuleWithProviders<any> = RouterModule.forRoot(routes);
