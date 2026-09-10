import type { InjectionKey, Slots } from 'vue'
import type { KeyStore } from '@/store/key'

export type PinpointOptions = {
  allowHtml: boolean
}

export const StoreKey: InjectionKey<KeyStore> = Symbol('pinpoint:store')
export const SlotsKey: InjectionKey<Slots> = Symbol('pinpoint:slots')
export const OptionsKey: InjectionKey<PinpointOptions> =
  Symbol('pinpoint:options')
