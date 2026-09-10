<template>
  <div
    ref="wrapper"
    class="pinpoint-modal-wrapper"
    @click="emit('close')"
  >
    <div
      class="pinpoint-modal-container"
      role="dialog"
      aria-modal="true"
      :aria-label="ariaLabel"
      @click.stop
    >
      <div class="pinpoint-modal-panel">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, nextTick, ref } from 'vue'

type Props = {
  ariaLabel?: string
}

withDefaults(defineProps<Props>(), { ariaLabel: 'Figure' })

const emit = defineEmits<{ close: [] }>()

const wrapper = ref<HTMLElement | null>(null)
let previouslyFocused: HTMLElement | null = null

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'

function getFocusable(): HTMLElement[] {
  return Array.from(wrapper.value?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])
}

function handleKeys(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.stopPropagation()
    emit('close')
    return
  }

  if (e.key !== 'Tab') return

  const focusable = getFocusable()

  if (!focusable.length) {
    e.preventDefault()
    return
  }

  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const active = document.activeElement

  if (e.shiftKey && (active === first || !wrapper.value?.contains(active))) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && active === last) {
    e.preventDefault()
    first.focus()
  }
}

onMounted(() => {
  previouslyFocused = document.activeElement as HTMLElement | null
  document.addEventListener('keydown', handleKeys)
  document.body.classList.add('pinpoint-overflow-hidden')

  nextTick(() => getFocusable()[0]?.focus())
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeys)
  document.body.classList.remove('pinpoint-overflow-hidden')
  previouslyFocused?.focus?.()
})
</script>

<style>
body.pinpoint-overflow-hidden {
  overflow: hidden;
}

.pinpoint-modal-wrapper {
  display: flex;
  flex-direction: column;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  max-height: 100vh;
  max-width: 100vw;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 200;
}

.pinpoint-modal-panel {
  background-color: white;
  overflow-x: auto;
  height: 100%;
  max-height: 100%;
}

.pinpoint-modal-container {
  height: 100%;
  margin: auto auto;

  @media (min-width: 768px) {
    height: auto;
  }
}
</style>
