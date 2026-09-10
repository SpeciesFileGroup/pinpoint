import { defineComponent, inject } from 'vue'
import { SlotsKey } from '@/keys'

const camelize = (key: string) =>
  key.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase())

export default defineComponent({
  name: 'PinpointSlot',
  inheritAttrs: false,
  props: {
    name: {
      type: String,
      required: true
    }
  },
  setup(props, { attrs, slots }) {
    const rootSlots = inject(SlotsKey, {})

    return () => {
      const slot = rootSlots[props.name]
      const slotProps = Object.fromEntries(
        Object.entries(attrs).map(([key, value]) => [camelize(key), value])
      )

      return slot ? slot(slotProps) : slots.default?.(slotProps)
    }
  }
})
