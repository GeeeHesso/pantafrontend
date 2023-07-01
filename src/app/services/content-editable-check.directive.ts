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
    if (e.code === 'Backspace' || e.code === 'Delete' ||
      e.code === 'ArrowRight' || e.code === 'ArrowLeft'){
      // allow delete
    } else if ((e.code === 'Period' || e.code === 'NumpadDecimal') && !valueStr.includes(".")) {
      // allow one decimal
    } else if (isNaN(key) || e.key === null || e.key === ' ') {
        e.preventDefault()
    }
  }

  @HostListener('keyup', ['$event']) onKeyup(e:KeyboardEvent) {
    const valueStr = this._elRef.nativeElement.innerText
    let value = Number(valueStr)
    // if it's a GEN that's being modified
    if (this.gen != undefined){
      if (e.code === 'Enter'|| e.code === 'NumpadEnter'){
        if (value > this.gen.maxMW){
          this._elRef.nativeElement.innerText = this.gen.maxMW
          this.gen.produceMW = this.gen.maxMW
        } else {
          this.gen.produceMW = value
        }
        this.saveGen(this.gen)
        //const editsDrawer: HTMLElement = document.getElementById("btnSaveGen") as HTMLElement
        //editsDrawer.click()
      }
    }
    // if it's a LOAD that's being modified
    else if (this.load != undefined){
      if (e.code === 'Enter'|| e.code === 'NumpadEnter'){
        if (value > 1000){
          this._elRef.nativeElement.innerText = 1000
          this.load.consumeMW = 1000
        } else {
          this.load.consumeMW = value
        }
        this.saveLoad(this.load)
        //const editsDrawer: HTMLElement = document.getElementById("btnSaveGen") as HTMLElement
        //editsDrawer.click()
      }
    }
  }
  saveGen(gen: Gen){
    if (gen.oldProduceMW !== gen.produceMW){
      this._containerService.editionMade = true;
      gen.pg = gen.produceMW / this._containerService.mapService.pantagruelData.baseMVA
      this._containerService.handleDrawerInEditMode()
    }
  }

  saveLoad(load: Load){
    if (load.oldConsumeMW !== load.consumeMW){
      this._containerService.editionMade = true
      load.pd = load.oldConsumeMW / this._containerService.mapService.pantagruelData.baseMVA
      this._containerService.handleDrawerInEditMode()
    }
  }

}
