import { Directive, Input } from '@angular/core'
import { Gen } from '../core/models/gen.model'
import { ContentCheckBase } from './content-check.base.directive'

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

  protected override _checkValue(value: number) {
    if (this._gen != undefined) {
      this._gen.newProduceMW = value
      if (this._gen.newProduceMW > this._maxValue) {
        this._elRef.nativeElement.innerText = this._maxValue
      }
      this._saveValue()
    }
  }

  private _saveValue() {
    if (this._gen.newProduceMW > this._maxValue) {
      this._gen.newProduceMW = this._maxValue
    }
    if (this._gen.newProduceMW !== this._gen.produceMW) {
      this._containerService.editionMade = true

      const pantagruelData = this._pantagruelData.getValue()

      Object.keys(pantagruelData.gen).forEach((g) => {
        if (this._gen.index == pantagruelData.gen[g].index) {
          pantagruelData.gen[g].produceMW = this._gen.newProduceMW
          pantagruelData.gen[g].pg = this._gen.newProduceMW / pantagruelData.baseMVA
          return
        }
      })

      this._pantagruelData.next(pantagruelData)

      this._containerService.handleDrawerInEditMode()
    }
  }
}
