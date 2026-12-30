<script setup lang="ts">
import { computed, ref } from 'vue'
import { TresCanvas } from '@tresjs/core'
import { ACESFilmicToneMapping } from 'three'
import PerfumeScene from './components/PerfumeScene.vue'
import ColorSwatches from './components/ColorSwatches.vue'
import ScrollSections from './components/ScrollSections.vue'
import { FRAGRANCE_SWATCHES } from './constants/fragrances'
import { useReducedMotion } from './composables/useReducedMotion'
import { useScrollChoreography } from './composables/useScrollChoreography'

const storyRef = ref<HTMLElement | null>(null)
const activeSwatchId = ref(FRAGRANCE_SWATCHES[0].id)
const touchOrbitLocked = ref(false)

const { prefersReducedMotion } = useReducedMotion()
const { rig: scrollRig, activeSection } = useScrollChoreography(storyRef)

const activeSwatch = computed(
  () =>
    FRAGRANCE_SWATCHES.find((swatch) => swatch.id === activeSwatchId.value) ??
    FRAGRANCE_SWATCHES[0],
)
</script>

<template>
  <!-- Fixed full-screen 3D studio canvas behind the scrollable story -->
  <div
    class="canvas-stage"
    :class="{ 'is-touch-locked': touchOrbitLocked }"
  >
    <TresCanvas
      window-size
      :dpr="[1, 2]"
      clear-color="#ebe6df"
      :tone-mapping="ACESFilmicToneMapping"
      :tone-mapping-exposure="1.05"
      antialias
    >
      <PerfumeScene
        :swatch="activeSwatch"
        :scroll-rig="scrollRig"
        :reduced-motion="prefersReducedMotion"
        :touch-orbit-locked="touchOrbitLocked"
      />
    </TresCanvas>
  </div>

  <!-- Three scrollable editorial sections over the fixed canvas -->
  <main ref="storyRef" class="scroll-story">
    <ScrollSections
      :active-swatch="activeSwatch"
      :active-section="activeSection"
    />
  </main>

  <!-- Floating liquid colour swatches & mobile 3D tilt toggle -->
  <ColorSwatches
    v-model="activeSwatchId"
    v-model:touch-orbit-locked="touchOrbitLocked"
    :swatches="FRAGRANCE_SWATCHES"
  />
</template>

<style scoped>
.canvas-stage {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  z-index: 0;
  touch-action: pan-y;
  user-select: none;
  -webkit-user-select: none;
  cursor: grab;
}

.canvas-stage.is-touch-locked {
  touch-action: none;
}

.canvas-stage:active {
  cursor: grabbing;
}

.scroll-story {
  position: relative;
  z-index: 2;
  width: 100%;
  pointer-events: none;
}
</style>
