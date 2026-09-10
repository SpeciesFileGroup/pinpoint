<template>
  <button
    class="pinpoint-figure-button"
    type="button"
    @click="emit('open')"
  >
    <img
      :src="figure.image || figure.thumb"
      :alt="alt"
      class="pinpoint-figure"
      loading="lazy"
    />
    <span
      v-if="figure.label"
      class="pinpoint-figure-label"
      >{{ figure.label }}</span
    >
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Figure } from '@/types'

type Props = {
  figure: Figure
}

const props = defineProps<Props>()
const emit = defineEmits<{ open: [] }>()

const alt = computed(
  () => props.figure.caption || props.figure.label || 'Figure'
)
</script>

<style>
.pinpoint-figure-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 0;
  background: none;
  border: none;
  cursor: pointer;
  font: inherit;
  color: inherit;
}

.pinpoint-figure {
  width: 128px;
  height: 128px;
  object-fit: contain;
  border: 1px solid black;
}

.pinpoint-figure-label {
  font-size: 0.85em;
}

.pinpoint-figure-image {
  max-width: 90vw;
  max-height: 90vh;
}
</style>
