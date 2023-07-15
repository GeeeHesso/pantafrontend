import { Directive, Input } from '@angular/core'
import { Bus } from '../../core/models/bus.model'
import { Load } from '../../core/models/load.model'
import { ContentCheckBase } from './content-check.base.directive'

/**
 * Check consumeMW value of a gen (max 1000 for now),
 * calculate pd,
 * and save values
 */
@Directive({
  standalone: true,
  selector: '[loadContentCheck]',
})
export class LoadContentCheckDirective extends ContentCheckBase {
  @Input('bus') bus!: Bus
  @Input('load') load!: Load

  protected override _maxValue = 1000

  protected override _checkValue(value: number): void {
    if (this.load != undefined) {
      this.load.newConsumeMW = value
      if (this.load.newConsumeMW > this._maxValue) {
        this._elRef.nativeElement.innerText = this._maxValue
      }
      this._saveValue()
    }
  }

  private _saveValue(): void {

    if (this.load.newConsumeMW > this._maxValue) {
      this.load.newConsumeMW = this._maxValue
    }
    if (this.load.newConsumeMW !== this.load.consumeMW) {
      this._editsService.editionMade = true

      // Balance between production and consumption
      const difference = this.load.consumeMW - this.load.newConsumeMW
      const newTotal = this._editsService.mapService.dataService.editedTotalCons$.getValue() - difference
      this._editsService.mapService.dataService.editedTotalCons$.next(newTotal)

      // Edit the displayed value
      const pantagruel_data = this._pantagruelData.getValue()
      Object.keys(pantagruel_data.load).forEach((l) => {
        if (this.load.index == pantagruel_data.load[l].index) {
          pantagruel_data.load[l].consumeMW = this.load.newConsumeMW
          pantagruel_data.load[l].pd = this.load.newConsumeMW / pantagruel_data.baseMVA
          return
        }
      })
      this._pantagruelData.next(pantagruel_data)
      this._editsService.mapService.drawOnMap()

      this._editsService.handleSidenavInEditMode()
    }
  }
}
