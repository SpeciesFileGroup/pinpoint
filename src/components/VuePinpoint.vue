<template>
  <div class="pinpoint-app">
    <div
      v-if="isLoading && slots.loading"
      class="pinpoint-loading"
    >
      <slot
        name="loading"
        :lead-id="leadId"
      />
    </div>
    <div
      class="pinpoint-key-title"
      v-if="store.state.metadata"
    >
      <slot
        name="title"
        :title="store.state.metadata.title"
        :metadata="store.state.metadata"
      >
        {{ store.state.metadata.title }}
      </slot>
    </div>
    <PreviousCouplets
      v-if="currentNode && currentNode.parentId !== null"
      :node="currentNode"
    />
    <Couplet v-if="currentNode" />
    <div
      v-if="error"
      class="pinpoint-error"
    >
      <slot
        name="error"
        :error="error"
      >
        {{ error.message }}
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, provide, reactive, ref, useSlots, watch } from 'vue'
import type { Figure, KeyFetcher, Metadata, Node } from '@/types'
import { useKeyStore } from '@/store/key'
import { OptionsKey, SlotsKey, StoreKey } from '@/keys'
import Couplet from './Couplet.vue'
import PreviousCouplets from './PreviousCouplets.vue'
import { EventNames } from '@/constants'

type Props = {
  leadId: number | string
  baseUrl: string
  projectToken: string
  fetcher?: KeyFetcher
  allowHtml?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  fetcher: undefined,
  allowHtml: true
})

defineSlots<{
  title?: (props: { title: string | null; metadata: Metadata }) => any
  loading?: (props: { leadId: number }) => any
  error?: (props: { error: Error }) => any
  text?: (props: { text: string; node: Node }) => any
  target?: (props: {
    label: string | null
    id: number | null
    node: Node
  }) => any
  figures?: (props: {
    figures: Figure[]
    node: Node | null
    open: (index: number) => void
  }) => any
  figure?: (props: {
    figure: Figure
    index: number
    figures: Figure[]
    node: Node | null
    open: () => void
  }) => any
  'figure-viewer'?: (props: {
    figure: Figure
    figures: Figure[]
    index: number
    node: Node | null
    close: () => void
    next: () => void
    previous: () => void
  }) => any
  'figure-next-label'?: () => any
  'figure-previous-label'?: () => any
  'button-up-label'?: (props: { node: Node }) => any
  'button-go-label'?: (props: { node: Node }) => any
  'button-next-label'?: (props: { node: Node }) => any
  'couplet-title'?: (props: { node: Node; coupletNumber: string }) => any
  'previous-couplets-title'?: () => any
}>()

const emit = defineEmits(Object.values(EventNames))

const slots = useSlots()
const store = useKeyStore(props)
const currentNode = computed(() => store.state.currentNode)
const error = ref<Error | null>(null)
const isLoading = ref(false)
const leadId = computed(() => Number(props.leadId))

provide(StoreKey, store)
provide(SlotsKey, slots)
provide(OptionsKey, reactive({ allowHtml: computed(() => props.allowHtml) }))

watch(
  [
    () => props.leadId,
    () => props.projectToken,
    () => props.baseUrl,
    () => props.fetcher
  ],
  () => {
    store.reset()
    store.setConfig(props)
    error.value = null
    isLoading.value = false

    if (!leadId.value || !props.baseUrl || !props.projectToken) return

    isLoading.value = true
    emit(EventNames.Start)
    emit(EventNames.Loading)

    const requested = leadId.value

    store
      .loadKey(requested)
      .then((response) => {
        emit(EventNames.End, response)
      })
      .catch((response) => {
        emit(EventNames.Error, response)
        error.value = response
      })
      .finally(() => {
        // A newer load may have started while this one was in flight.
        if (requested === leadId.value) {
          isLoading.value = false
        }
      })
  },
  {
    immediate: true
  }
)

defineExpose({
  getState: () => store.state,
  setCurrentNode: store.setCurrentNode,
  isLoading: computed(() => isLoading.value)
})
</script>
