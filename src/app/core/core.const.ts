import { InjectionToken } from '@angular/core'
import { BehaviorSubject } from 'rxjs'
import { Pantagruel } from './models/pantagruel'
import {MapOptions} from "./models/options.model";
import {LatLng} from "leaflet";

export const URL_LOCAL_NETWORK = '/assets/data/pantagruelDate.json'

export const URL_API_BASE = 'https://pantagruelapi.p645.hevs.ch/'
//const PANTAGRUEL_API = 'http://127.0.0.1:8080/'
export const URL_API_DEFAULT_NETWORK = URL_API_BASE + 'networks/pantagruel'
export const URL_API_AVAILABLE_DATES = URL_API_BASE + 'entsoe/available_dates'
export const URL_API_DC_PF = URL_API_BASE + 'pf/dc_pf'
export const URL_API_AC_PF = URL_API_BASE + 'pf/ac_pf'
export const URL_API_DC_OPF = URL_API_BASE + 'opf/dc_opf'
export const URL_API_AC_OPF = URL_API_BASE + 'opf/ac_opf'
export const URL_API_DC_OPF_COUNTRY = URL_API_BASE + 'opf/dc_opf_country'
export const URL_API_AC_OPF_COUNTRY = URL_API_BASE + 'opf/ac_opf_country'
export const URL_API_DC_OPF_ENTSOE = URL_API_BASE + 'panta/dc_opf_entsoe'
export const URL_API_AC_OPF_ENTSOE = URL_API_BASE + 'panta/ac_opf_entsoe'

export const INACTIVE_COLOR = '#ffffff'
export const DEFAULT_SIZE_GEN = 5
export const DEFAULT_COLOR_GEN = '#000000'
export const DEFAULT_SIZE_LOAD = 2.5
export const DEFAULT_WIDTH_BRANCH = 1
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
  false,
  true,
  false,
  false,
  6,
  new LatLng(48, 10),
)
