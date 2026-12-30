<script setup lang="ts">
import { computed, ref } from 'vue'
import { TresCanvas } from '@tresjs/core'
import { ACESFilmicToneMapping } from 'three'
import PerfumeScene from './components/PerfumeScene.vue'
import ColorSwatches from './components/ColorSwatches.vue'
import { FRAGRANCE_SWATCHES } from './constants/fragrances'

const activeSwatchId = ref(FRAGRANCE_SWATCHES[0].id)

const activeSwatch = computed(
  () =>
    FRAGRANCE_SWATCHES.find((swatch) => swatch.id === activeSwatchId.value) ??
    FRAGRANCE_SWATCHES[0],
)
</script>

<template>
  <main class="studio-viewport">
    <TresCanvas
      window-size
      :dpr="[1, 2]"
      clear-color="#ebe6df"
      :tone-mapping="ACESFilmicToneMapping"
      :tone-mapping-exposure="1.05"
      antialias
    >
      <PerfumeScene :swatch="activeSwatch" />
    </TresCanvas>

    <ColorSwatches
      v-model="activeSwatchId"
      :swatches="FRAGRANCE_SWATCHES"
    />
  </main>
</template>

<style scoped>
.studio-viewport {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  cursor: grab;
}

.studio-viewport:active {
  cursor: grabbing;
}
</style>
