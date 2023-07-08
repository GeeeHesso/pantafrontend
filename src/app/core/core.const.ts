import { InjectionToken } from '@angular/core'
import { BehaviorSubject } from 'rxjs'
import { Pantagruel } from './models/pantagruel'
import {MapOptions} from "./models/options.model";
import {LatLng} from "leaflet";

const PANTAGRUEL_API = 'https://pantagruelapi.p645.hevs.ch/'
//const PANTAGRUEL_API = 'http://127.0.0.1:8080/'
export const PANTAGRUEL_API_DEFAULT_PATH = PANTAGRUEL_API + 'networks/pantagruel'
export const PANTAGRUEL_API_AVAILABLE_DATES = PANTAGRUEL_API + 'entsoe/available_dates'
export const PANTAGRUEL_API_DATETIME_PATH = PANTAGRUEL_API + 'panta/dc_opf_entsoe'
export const PANTAGRUEL_API_COUNTRY_PATH = PANTAGRUEL_API + 'opf/dc_opf_country'
export const PANTAGRUEL_API_DC_PF_PATH = PANTAGRUEL_API + 'pf/dc_pf'
export const PANTAGRUEL_LOCAL_PATH = '/assets/data/pantagruelDate.json'

export const INACTIVE_COLOR = '#ffffff'
export const DEFAULT_SIZE_GEN = 10
export const DEFAULT_COLOR_GEN = '#000000'
export const DEFAULT_SIZE_LOAD = 8
export const DEFAULT_WIDTH_BRANCH = 5
export const DEFAULT_COLOR_BRANCH = '#B5B5B5'
export const DEFAULT_COLOR_BUS = '#757575'

export const PANTAGRUEL_DATA = new InjectionToken<BehaviorSubject<Pantagruel>>(
  'pantagruel.data.token',
)

export const DEFAULT_OPTIONS: MapOptions = new MapOptions(
  false,
  true,
  true,
  true,
  true,
  true,
  false,
  false,
  true,
  false,
  false,
  6,
  new LatLng(48, 10),
)
