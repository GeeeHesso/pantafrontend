import {Component} from '@angular/core'
import { MatIconModule } from '@angular/material/icon'
import { MapService } from '../core/services/map.service'
import {ResolveEnd, Router} from "@angular/router";
import {getDownloadURL, ref} from "firebase/storage";

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss'],
  standalone: true,
  imports: [MatIconModule],
})
export class MapComponent{
  constructor(private _mapService: MapService, private _router: Router) {

    this._router.events.subscribe((routerData) => {
      if (routerData instanceof ResolveEnd) {
        this._mapService.initMap()

        if (routerData.url === "/") {
          this._mapService.getDefaultData()
        } else {
          const fileRef = routerData.url.substring(1);
          const dataRef = ref(this._mapService.firebaseStorage, fileRef);
          getDownloadURL(dataRef)
            .then((FirebaseUrl) => {
              this._mapService.scenarioMode = true
              this._mapService.getProvidedData(FirebaseUrl)
            })
            .catch((error) => {
              //ToDo: display error message
              this._mapService.getDefaultData()
            });
        }
      }
    })

  }
}
