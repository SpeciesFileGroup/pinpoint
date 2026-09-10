<template>
  <div
    v-if="previousCouplets.length"
    class="pinpoint-previous-couplets"
  >
    <h2>
      <PinpointSlot name="previous-couplets-title">Previous couplets</PinpointSlot>
    </h2>
    <div class="pinpoint-previous-list">
      <PreviousList :nodes="previousCouplets" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Node } from '@/types'
import PreviousList from './PreviousList.vue'
import PinpointSlot from './PinpointSlot'
import { useStore } from '@/composables'

type Props = {
  node: Node
}

const props = defineProps<Props>()

const store = useStore()

const previousCouplets = computed(() => store.getPath(props.node))
</script>
