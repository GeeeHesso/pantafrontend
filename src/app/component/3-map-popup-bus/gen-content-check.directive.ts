import { Directive, Input } from '@angular/core'
import { Gen } from '../../core/models/gen.model'
import { ContentCheckBase } from './content-check.base.directive'
import {Bus} from "../../core/models/bus.model";

/**
 * Check produceMW value of a gen according to its maximum,
 * calculate pg
 * and save values
 */
@Directive({
  standalone: true,
  selector: '[genContentCheck]',
})
export class GenContentCheckDirective extends ContentCheckBase {
  private _gen!: Gen
  @Input('bus') bus!: Bus
  @Input('gen') set gen(value: Gen) {
    this._gen = value
    this._maxValue = value.maxMW
  }

  protected override _checkValue(value: number): void {
    if (this._gen != undefined) {
      this._gen.newProduceMW = value
      if (this._gen.newProduceMW > this._maxValue) {
        this._elRef.nativeElement.innerText = this._maxValue
      }
      this._saveValue()
    }
  }

  private _saveValue(): void {
    if (this._gen.newProduceMW > this._maxValue) {
      this._gen.newProduceMW = this._maxValue
    }
    if (this._gen.newProduceMW !== this._gen.produceMW) {
      this._editsService.editionMade = true

      // Balance between production and consumption
      console.log(this._gen.newProduceMW +" --> "+ this._gen.produceMW)
      const difference = this._gen.produceMW - this._gen.newProduceMW
      console.log(this._gen.produceMW +" - " + this._gen.newProduceMW + " = "+ difference)
      console.log("rounded difference: "+ Math.round(difference*100)/100)
      const newTotal = this._editsService.mapService.dataService.editedTotalProd$.getValue() - Math.round(difference*100)/100
      console.log( this._editsService.mapService.dataService.editedTotalProd$.getValue() +" - " +  Math.round(difference*100)/100 + "= "+newTotal)
      console.log("rounded new total prod: "+ Math.round(newTotal*100)/100)
      this._editsService.mapService.dataService.editedTotalProd$.next(Math.round(newTotal*100)/100)

      if (this._gen.newProduceMW !== this._gen.originalProduceMW) {
        const editedBus = this._editsService.mapService.dataService.editedBus$.getValue()
        let alreadyEdited = false
        editedBus.forEach((b)=>{
          if (b.index == this._gen.gen_bus){
            alreadyEdited = true
            this._editsService.mapService.dataService.editedBus$.next(editedBus)
          }
        })
        if (!alreadyEdited){
          editedBus.push(this.bus)
          this._editsService.mapService.dataService.editedBus$.next(editedBus)
        }
      } else {
        if (this._editsService.mapService.dataService.isSameAsOriginal(this._gen.gen_bus)){
          const editedBus = this._editsService.mapService.dataService.editedBus$.getValue()
          editedBus.forEach((b,i)=>{
            if (b.index == this._gen.gen_bus){
              editedBus.splice(i,1)
            }
          })
          this._editsService.mapService.dataService.editedBus$.next(editedBus)
        }
      }

      // Edit the displayed value
      const data = this._pantagruelData.getValue()
      Object.keys(data.gen).forEach((g) => {
        if (this._gen.index == data.gen[g].index) {
          data.gen[g].produceMW = this._gen.newProduceMW
          data.gen[g].pg = this._gen.newProduceMW / data.baseMVA
          return
        }
      })
      this._pantagruelData.next(data)
      this._editsService.mapService.drawOnMap()

      this._editsService.handleSidenavInEditMode()
    }
  }


}
