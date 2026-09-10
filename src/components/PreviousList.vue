<template>
  <ul
    v-if="nodes?.length"
    class="pinpoint-previous-list"
  >
    <li>
      <span
        class="pinpoint-previous-list-item"
        role="button"
        tabindex="0"
        @click="onSelect"
        @keydown.enter.prevent="onSelect"
        @keydown.space.prevent="onSelect"
      >
        [{{ store.getCoupletNumberFor(nodes[0]) }}]
        <LeadText :node="nodes[0]" />
      </span>
      <PreviousList :nodes="nodes.slice(1)" />
    </li>
  </ul>
</template>

<script setup lang="ts">
import type { Node } from '@/types'
import PreviousList from './PreviousList.vue'
import LeadText from './LeadText.vue'
import { useStore } from '@/composables'

type Props = {
  nodes: Node[]
}

const props = defineProps<Props>()

const store = useStore()

function onSelect() {
  const parentId = props.nodes[0]?.parentId

  if (parentId !== null && parentId !== undefined) {
    store.setCurrentNode(parentId)
  }
}
</script>

<style>
.pinpoint-previous-list-item {
  cursor: pointer;
}
</style>
