import {Bus} from "./bus.model";
import {Gen} from "./gen.model";
import {Branch} from "./branch.model";
import {Load} from "./load.model";

export interface Pantagruel {
  bus: {[key: string]: Bus }
  source_type: string
  name: string
  dcline: {[key: string]: string }
  source_version: string
  gen: Gen
  branch: {[key: string]: Branch }
  storage: Storage
  switch: {[key: string]: string }
  baseMVA: number
  per_unit: boolean
  shunt: {[key: string]: string }
  load: {[key: string]: Load }
}
