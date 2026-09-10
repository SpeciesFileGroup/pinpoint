<template>
  <PinpointSlot
    name="text"
    :text="node.text"
    :node="node"
  >
    <span
      v-if="options.allowHtml"
      class="pinpoint-lead-text"
      v-html="node.text"
    />
    <span
      v-else
      class="pinpoint-lead-text"
      >{{ node.text }}</span
    >
  </PinpointSlot>
</template>

<script setup lang="ts">
import { inject } from 'vue'
import type { Node } from '@/types'
import { OptionsKey } from '@/keys'
import PinpointSlot from './PinpointSlot'

type Props = {
  node: Node
}

defineProps<Props>()

const options = inject(OptionsKey, { allowHtml: true })
</script>
