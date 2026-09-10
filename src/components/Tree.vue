<template>
  <ul class="pinpoint-tree">
    <li>
      <span
        class="pinpoint-tree-item"
        role="button"
        tabindex="0"
        @click="onSelect"
        @keydown.enter.prevent="onSelect"
        @keydown.space.prevent="onSelect"
      >
        [{{ store.getCoupletNumberFor(node) }}] <LeadText :node="node" />
        <span v-if="isDisplayableLabel(node.targetLabel)"
          >[{{ node.targetLabel }}]</span
        >
      </span>
      <VTree
        v-for="child in children"
        :key="child.id"
        :node="child"
      />
    </li>
  </ul>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import VTree from '@/components/Tree.vue'
import LeadText from '@/components/LeadText.vue'
import type { Node } from '@/types'
import { useStore } from '@/composables'
import { isDisplayableLabel } from '@/utils'

type Props = {
  node: Node
}

const props = defineProps<Props>()

const store = useStore()

const children = computed(() =>
  props.node.children
    .map((id) => store.state.nodes[id])
    .filter((node): node is Node => Boolean(node))
)

function onSelect() {
  if (props.node.parentId !== null) {
    store.setCurrentNode(props.node.parentId)
  }
}
</script>

<style>
.pinpoint-tree {
  padding: 0;
  list-style: none;
}

.pinpoint-tree {
  ul {
    margin-left: 1rem;
  }

  span {
    cursor: pointer;
  }
}
</style>
