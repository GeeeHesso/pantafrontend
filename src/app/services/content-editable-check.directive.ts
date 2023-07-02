import {Directive, ElementRef, HostListener, Input} from '@angular/core';
import {Load} from "../models/load.model";
import {Bus} from "../models/bus.model";
import {Gen} from "../models/gen.model";
import {DataService} from "./data.service";
import {MapService} from "./map.service";
import {ContainerService} from "./container.service";

@Directive({
  selector: '[appContentEditableCheck]',
})
export class ContentEditableCheckDirective{
  @Input('bus') bus!: Bus;
  @Input('load') load!: Load;
  @Input('gen') gen!: Gen;

  constructor(private _elRef: ElementRef,
              private _dataService: DataService,
              private _mapService: MapService,
              private _containerService: ContainerService) {
  }

  @HostListener('keydown', ['$event']) onKeydown(e:KeyboardEvent) {
    const valueStr = this._elRef.nativeElement.innerText
    let key = Number(e.key)

    if (e.code === 'Enter'|| e.code === 'NumpadEnter'){
      let value = Number(valueStr)
      e.preventDefault()
      if (this.gen != undefined){
        this.gen.newProduceMW = value
          if (this.gen.newProduceMW > this.gen.maxMW){
            this._elRef.nativeElement.innerText = this.gen.maxMW
          }
          this.saveGen(this.gen)
      }
      // if it's a LOAD that's being modified
      else if (this.load != undefined){
        this.load.newConsumeMW = value
          if (this.load.newConsumeMW > 1000){
            this._elRef.nativeElement.innerText = 1000
          }
          this.saveLoad(this.load)

      }
    } else if (e.code === 'Backspace' || e.code === 'Delete'
      || e.code === 'ArrowRight' || e.code === 'ArrowLeft'){
      // allow delete
    } else if ((e.code === 'Period' || e.code === 'NumpadDecimal') && !valueStr.includes(".")) {
      // allow one decimal
    } else if (isNaN(key) || e.key === null || e.key === ' ') {
        e.preventDefault()
    }
  }


  saveGen(gen: Gen){
    if (gen.newProduceMW > gen.maxMW){
      gen.newProduceMW = gen.maxMW
    }
    if (gen.newProduceMW !== gen.produceMW){
      this._containerService.editionMade = true;
      //TODO: understand why if i change only the gen.produceMW and .pg it's work but not after cancel button
      //For each is because some index doesn't correspond to main tag
      Object.keys(this._containerService.mapService.pantagruelData.gen).forEach((g) => {
        if (gen.index == this._containerService.mapService.pantagruelData.gen[g].index){
          this._containerService.mapService.pantagruelData.gen[g].produceMW = gen.newProduceMW
          this._containerService.mapService.pantagruelData.gen[g].pg = gen.newProduceMW / this._containerService.mapService.pantagruelData.baseMVA
          return
        }
      })
      this._containerService.handleDrawerInEditMode()
    }
  }

  saveLoad(load: Load){

    if (load.newConsumeMW > 1000){
      load.newConsumeMW = 1000
    }
    if (load.newConsumeMW !== load.consumeMW){
      this._containerService.editionMade = true
      //TODO: understand why if i change only the load.consumeWM and .pd it's work but not after cancel button
      //For each is because some index doesn't correspond to main tag
      Object.keys(this._containerService.mapService.pantagruelData.load).forEach((l) => {
        if (load.index == this._containerService.mapService.pantagruelData.load[l].index){
          this._containerService.mapService.pantagruelData.load[l].consumeMW = load.newConsumeMW
          this._containerService.mapService.pantagruelData.load[l].pd = load.newConsumeMW / this._mapService.pantagruelData.baseMVA
          return
        }
      })
      this._containerService.handleDrawerInEditMode()
    }
  }

}
