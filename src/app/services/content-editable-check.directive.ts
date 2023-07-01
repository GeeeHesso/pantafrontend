import {Directive, ElementRef, HostListener, Input} from '@angular/core';
import {Load} from "../models/load.model";
import {Bus} from "../models/bus.model";
import {Gen} from "../models/gen.model";
import {DataService} from "./data.service";
import {MapService} from "./map.service";

@Directive({
  selector: '[appContentEditableCheck]',
})
export class ContentEditableCheckDirective{
  @Input('bus') bus!: Bus;
  @Input('load') load!: Load;
  @Input('gen') gen!: Gen;

  constructor(private _elRef: ElementRef,
              private _dataService: DataService,
              private _mapService: MapService) {
  }

  @HostListener('keydown', ['$event']) onKeydown(e:KeyboardEvent) {
    const valueStr = this._elRef.nativeElement.innerText
    let key = Number(e.key)
    if (e.code === 'Backspace' || e.code === 'Delete'
      || e.code === 'ArrowRight' || e.code === 'ArrowLeft'){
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
      this.gen.newProduceMW = value
      if (e.code === 'Enter'|| e.code === 'NumpadEnter'){
        const editsDrawer: HTMLElement = document.getElementById("btnSaveGen") as HTMLElement
        editsDrawer.click()
      }
    }
    // if it's a LOAD that's being modified
    else if (this.load != undefined){
      this.load.newConsumeMW = value
      if (e.code === 'Enter' || e.code === 'NumpadEnter'){
        const editsDrawer: HTMLElement = document.getElementById("btnSaveLoad") as HTMLElement
        editsDrawer.click()
      }
    }
  }

}
