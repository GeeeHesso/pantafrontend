import { Directive, Input } from '@angular/core'
import { Gen } from '../../core/models/gen.model'
import { ContentCheckBase } from './content-check.base.directive'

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
      const difference = this._gen.produceMW - this._gen.newProduceMW
      const newTotal = this._editsService.mapService.dataService.editedTotalProd$.getValue() - difference
      this._editsService.mapService.dataService.editedTotalProd$.next(newTotal)

      // Edit the displayed value
      const PANTAGRUEL_DATA = this._pantagruelData.getValue()
      Object.keys(PANTAGRUEL_DATA.gen).forEach((g) => {
        if (this._gen.index == PANTAGRUEL_DATA.gen[g].index) {
          PANTAGRUEL_DATA.gen[g].produceMW = this._gen.newProduceMW
          PANTAGRUEL_DATA.gen[g].pg = this._gen.newProduceMW / PANTAGRUEL_DATA.baseMVA
          return
        }
      })
      this._pantagruelData.next(PANTAGRUEL_DATA)
      this._editsService.mapService.drawOnMap()

      this._editsService.handleSidenavInEditMode()
    }
  }
}
