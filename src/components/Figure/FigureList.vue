<template>
  <PinpointSlot
    v-if="figures.length"
    name="figures"
    :figures="figures"
    :node="node"
    :open="open"
  >
    <div class="pinpoint-figure-list">
      <PinpointSlot
        v-for="(figure, index) in figures"
        :key="figure.id ?? `${figure.position}-${figure.image}`"
        name="figure"
        :figure="figure"
        :index="index"
        :figures="figures"
        :node="node"
        :open="() => open(index)"
      >
        <FigureItem
          :figure="figure"
          @open="open(index)"
        />
      </PinpointSlot>
    </div>
  </PinpointSlot>

  <PinpointSlot
    v-if="activeFigure"
    name="figure-viewer"
    :figure="activeFigure"
    :figures="figures"
    :index="activeIndex"
    :node="node"
    :close="close"
    :next="next"
    :previous="previous"
  >
    <VModal
      :aria-label="activeFigure.caption || activeFigure.label || 'Figure'"
      @close="close"
    >
      <div class="pinpoint-figure-viewer">
        <button
          v-if="figures.length > 1"
          class="pinpoint-figure-viewer-previous"
          type="button"
          aria-label="Previous figure"
          @click="previous"
        >
          <PinpointSlot name="figure-previous-label">&#8249;</PinpointSlot>
        </button>
        <img
          class="pinpoint-figure-image"
          :src="activeFigure.original || activeFigure.image"
          :alt="activeFigure.caption || activeFigure.label || 'Figure'"
        />
        <button
          v-if="figures.length > 1"
          class="pinpoint-figure-viewer-next"
          type="button"
          aria-label="Next figure"
          @click="next"
        >
          <PinpointSlot name="figure-next-label">&#8250;</PinpointSlot>
        </button>
      </div>
      <p
        v-if="activeFigure.caption"
        class="pinpoint-figure-caption"
      >
        {{ activeFigure.caption }}
      </p>
    </VModal>
  </PinpointSlot>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Figure, Node } from '@/types'
import FigureItem from './FigureItem.vue'
import PinpointSlot from '../PinpointSlot'
import VModal from '../Modal.vue'

type Props = {
  figures: Figure[]
  node?: Node | null
}

const props = withDefaults(defineProps<Props>(), { node: null })

const activeIndex = ref<number | null>(null)

const activeFigure = computed(() =>
  activeIndex.value === null ? null : (props.figures[activeIndex.value] ?? null)
)

function open(index: number) {
  activeIndex.value = index
}

function close() {
  activeIndex.value = null
}

function step(offset: number) {
  const total = props.figures.length

  if (activeIndex.value === null || total === 0) return

  activeIndex.value = (activeIndex.value + offset + total) % total
}

const next = () => step(1)
const previous = () => step(-1)

watch(
  () => props.figures,
  () => close()
)
</script>

<style>
.pinpoint-figure-list {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 1rem;
}

.pinpoint-figure-viewer {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 0.5rem;
}

.pinpoint-figure-caption {
  margin: 0;
  padding: 0.5rem;
}
</style>
