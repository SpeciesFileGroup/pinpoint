<template>
  <div class="pinpoint-node-container">
    <template v-if="node">
      <div class="pinpoint-node">
        <button
          v-if="node.children.length"
          class="pinpoint-button-go"
          type="button"
          @click="store.setCurrentNode(node.id)"
        >
          <PinpointSlot
            name="button-go-label"
            :node="node"
            >Go</PinpointSlot
          >
        </button>

        <p class="pinpoint-node-text">
          <LeadText :node="node" />
        </p>
        <p
          v-if="isDisplayableLabel(node.targetLabel)"
          class="pinpoint-node-target"
        >
          <PinpointSlot
            name="target"
            :label="node.targetLabel"
            :id="node.targetId"
            :node="node"
          >
            {{ node.targetLabel }}
          </PinpointSlot>
        </p>

        <FigureList
          :figures="node.figures"
          :node="node"
        />
      </div>
      <div
        v-if="node.children.length"
        class="pinpoint-node-children-container"
      >
        <div class="pinpoint-node-next-container">
          <button
            class="pinpoint-node-next-button"
            type="button"
            @click="store.setCurrentNode(node.id)"
          >
            <PinpointSlot
              name="button-next-label"
              :node="node"
              >Next</PinpointSlot
            >
          </button>
        </div>
        <VTree
          v-for="child in children"
          :key="child.id"
          :node="child"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Node } from '@/types'
import { useStore } from '@/composables'
import { isDisplayableLabel } from '@/utils'
import VTree from './Tree.vue'
import LeadText from './LeadText.vue'
import PinpointSlot from './PinpointSlot'
import FigureList from './Figure/FigureList.vue'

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
</script>

<style>
.pinpoint-node-container {
  display: flex;
  flex-direction: column;
  border: 1px solid black;
  padding: 1rem 2rem;
}
.pinpoint-node {
  border: 1px solid black;
  padding: 1rem 2rem;
}
</style>
