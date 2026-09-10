<template>
  <div
    v-if="currentNode"
    class="pinpoint-couplet"
  >
    <div class="pinpoint-couplet-container">
      <button
        v-if="currentNode.parentId !== null"
        class="pinpoint-button-up"
        type="button"
        @click="store.setCurrentNode(currentNode.parentId)"
      >
        <PinpointSlot
          name="button-up-label"
          :node="currentNode"
          >Up</PinpointSlot
        >
      </button>
      <div class="pinpoint-couplet-node">
        <h1 v-if="currentNode.parentId !== null">
          <PinpointSlot
            name="couplet-title"
            :node="currentNode"
            :coupletNumber="currentNode.coupletNumber"
          >
            Couplet {{ currentNode.coupletNumber }}
          </PinpointSlot>
        </h1>

        <p
          v-if="
            isDisplayableLabel(currentNode.targetLabel) &&
            currentNode.parentId === null
          "
          class="pinpoint-node-target"
        >
          <PinpointSlot
            name="target"
            :label="currentNode.targetLabel"
            :id="currentNode.targetId"
            :node="currentNode"
          >
            {{ currentNode.targetLabel }}
          </PinpointSlot>
        </p>

        <FigureList
          :figures="currentNode.figures"
          :node="currentNode"
        />
      </div>
    </div>
    <div class="pinpoint-couplet-children-container">
      <Node
        v-for="node in nodes"
        :node="node"
        :key="node.id"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Node as NodeType } from '@/types'
import { useStore } from '@/composables'
import { isDisplayableLabel } from '@/utils'
import Node from './Node.vue'
import PinpointSlot from './PinpointSlot'
import FigureList from './Figure/FigureList.vue'

const store = useStore()

const currentNode = computed(() => store.state.currentNode)

const nodes = computed(() =>
  (currentNode.value?.children ?? [])
    .map((id) => store.state.nodes[id])
    .filter((node): node is NodeType => Boolean(node))
)
</script>

<style>
.pinpoint-couplet-children-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 2rem;
}
</style>
