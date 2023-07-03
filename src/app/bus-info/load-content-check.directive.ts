import { Directive, Input } from '@angular/core'
import { Bus } from '../core/models/bus.model'
import { Load } from '../core/models/load.model'
import { ContentCheckBase } from './content-check.base.directive'

@Directive({
  standalone: true,
  selector: '[loadContentCheck]',
})
export class LoadContentCheckDirective extends ContentCheckBase {
  @Input('bus') bus!: Bus
  @Input('load') load!: Load

  protected override _maxValue = 1000

  protected override _checkValue(value: number) {
    if (this.load != undefined) {
      this.load.newConsumeMW = value
      if (this.load.newConsumeMW > this._maxValue) {
        this._elRef.nativeElement.innerText = this._maxValue
      }
      this._saveValue()
    }
  }

  private _saveValue() {
    if (this.load.newConsumeMW > this._maxValue) {
      this.load.newConsumeMW = this._maxValue
    }
    if (this.load.newConsumeMW !== this.load.consumeMW) {
      this._containerService.editionMade = true

      const pantagruelData = this._pantagruelData.getValue()

      Object.keys(pantagruelData.load).forEach((l) => {
        if (this.load.index == pantagruelData.load[l].index) {
          pantagruelData.load[l].consumeMW = this.load.newConsumeMW
          pantagruelData.load[l].pd = this.load.newConsumeMW / pantagruelData.baseMVA
          return
        }
      })

      this._pantagruelData.next(pantagruelData)

      this._containerService.handleDrawerInEditMode()
    }
  }
}
