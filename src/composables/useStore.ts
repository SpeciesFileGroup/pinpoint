import { inject } from 'vue'
import { StoreKey } from '@/keys'
import type { KeyStore } from '@/store/key'

export function useStore(): KeyStore {
  const store = inject(StoreKey, null)

  if (!store) {
    throw new Error('Pinpoint components must be used inside <VuePinpoint>.')
  }

  return store
}
