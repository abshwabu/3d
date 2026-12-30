<script setup lang="ts">
import { computed, defineAsyncComponent, ref } from 'vue'
import ColorSwatches from './components/ColorSwatches.vue'
import ScrollSections from './components/ScrollSections.vue'
import SceneLoader from './components/SceneLoader.vue'
import StaticProductFallback from './components/StaticProductFallback.vue'
import { FRAGRANCE_SWATCHES } from './constants/fragrances'
import { useReducedMotion } from './composables/useReducedMotion'
import { useScrollChoreography } from './composables/useScrollChoreography'
import { detectWebGLSupport } from './utils/webgl'

const storyRef = ref<HTMLElement | null>(null)
const activeSwatchId = ref(FRAGRANCE_SWATCHES[0].id)
const touchOrbitLocked = ref(false)

// Static fallback is shown only when creating a WebGL context actually fails
const webglSupported = ref(detectWebGLSupport())
const isSceneReady = ref(false)
const loadProgress = ref<number | null>(null)

const LazyStudioCanvas = defineAsyncComponent({
  loader: () => import('./components/StudioCanvas.vue'),
  onError(_error, retry, fail, attempts) {
    if (attempts <= 2) {
      retry()
      return
    }
    isSceneReady.value = true
    fail()
  },
})

const { prefersReducedMotion } = useReducedMotion()
const { rig: scrollRig, activeSection } = useScrollChoreography(storyRef)

const activeSwatch = computed(
  () =>
    FRAGRANCE_SWATCHES.find((swatch) => swatch.id === activeSwatchId.value) ??
    FRAGRANCE_SWATCHES[0],
)

const showLoader = computed(() => webglSupported.value && !isSceneReady.value)

function handleSceneReady() {
  isSceneReady.value = true
}

function handleLoadProgress(percent: number | null) {
  loadProgress.value = percent
}

function handleWebGLFailed() {
  webglSupported.value = false
  isSceneReady.value = true
}
</script>

<template>
  <!-- Fixed full-screen stage: lazy-loaded 3D canvas, or static fallback only if WebGL context creation fails -->
  <div
    class="canvas-stage"
    :class="{
      'is-touch-locked': touchOrbitLocked && webglSupported,
      'is-static': !webglSupported,
    }"
  >
    <LazyStudioCanvas
      v-if="webglSupported"
      :swatch="activeSwatch"
      :scroll-rig="scrollRig"
      :reduced-motion="prefersReducedMotion"
      :touch-orbit-locked="touchOrbitLocked"
      @ready="handleSceneReady"
      @load-progress="handleLoadProgress"
      @webgl-failed="handleWebGLFailed"
    />
    <StaticProductFallback
      v-else
      :swatch="activeSwatch"
    />
  </div>

  <!-- Studio loading indicator while the lazy 3D bundle or GLB model loads -->
  <Transition name="loader-fade">
    <SceneLoader
      v-if="showLoader"
      :progress="loadProgress"
      :label="loadProgress !== null ? 'Loading 3D model' : 'Loading 3D studio'"
    />
  </Transition>

  <!-- Three scrollable editorial sections over the fixed stage -->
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

.canvas-stage.is-static {
  cursor: default;
}

.canvas-stage:not(.is-static):active {
  cursor: grabbing;
}

.scroll-story {
  position: relative;
  z-index: 2;
  width: 100%;
  pointer-events: none;
}

.loader-fade-enter-active,
.loader-fade-leave-active {
  transition: opacity 0.35s ease;
}

.loader-fade-enter-from,
.loader-fade-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .loader-fade-enter-active,
  .loader-fade-leave-active {
    transition: none;
  }
}
</style>
