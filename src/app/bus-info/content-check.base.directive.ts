import { Directive, ElementRef, HostListener, Inject } from '@angular/core'
import { BehaviorSubject } from 'rxjs'
import { PANTAGRUEL_DATA } from '../core/core.const'
import { Pantagruel } from '../core/models/pantagruel'
import { ContainerService } from '../core/services/container.service'
import { MapService } from '../core/services/map.service'

@Directive()
export class ContentCheckBase {
  protected _maxValue!: number

  constructor(
    protected _mapService: MapService,
    protected _containerService: ContainerService,
    protected _elRef: ElementRef,
    @Inject(PANTAGRUEL_DATA) protected _pantagruelData: BehaviorSubject<Pantagruel>,
  ) {}

  @HostListener('keydown', ['$event']) onKeydown(e: KeyboardEvent) {
    const valueStr = this._elRef.nativeElement.innerText
    let key = Number(e.key)

    if (e.code === 'Enter' || e.code === 'NumpadEnter') {
      const value = Number(valueStr)
      e.preventDefault()

      this._checkValue(value)
    } else if (
      e.code === 'Backspace' ||
      e.code === 'Delete' ||
      e.code === 'ArrowRight' ||
      e.code === 'ArrowLeft'
    ) {
      // allow delete
    } else if ((e.code === 'Period' || e.code === 'NumpadDecimal') && !valueStr.includes('.')) {
      // allow one decimal
    } else if (isNaN(key) || e.key === null || e.key === ' ') {
      e.preventDefault()
    }
  }

  protected _checkValue(value: number) {
    // @see child
  }
}
