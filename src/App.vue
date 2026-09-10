<template>
  <VuePinpoint
    v-if="config"
    :lead-id="config.leadId"
    :base-url="config.baseUrl"
    :project-token="config.projectToken"
    @loading="() => (isLoading = true)"
    @end="() => (isLoading = false)"
    @error="() => (isLoading = false)"
  >
    <template #loading>
      <div class="demo-loading">
        <h1>Loading...</h1>
      </div>
    </template>
  </VuePinpoint>
  <DemoPanelAPI
    @set="(data: DemoConfig) => (config = { ...data })"
    :disabled="isLoading"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import VuePinpoint from './components/VuePinpoint.vue'
import DemoPanelAPI, { type DemoConfig } from './components/Demo/DemoPanelAPI.vue'

const config = ref<DemoConfig | null>(null)
// The overlay comes from the #loading slot; the events only drive the panel.
const isLoading = ref(false)
</script>

<style scoped>
.demo-loading {
  top: 0;
  left: 0;
  position: fixed;
  height: 100vh;
  width: 100vw;
  z-index: 10;
  background-color: rgb(255, 255, 255);
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
