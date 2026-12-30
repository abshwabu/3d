<script setup lang="ts">
import { onBeforeUnmount } from 'vue'
import { TresCanvas } from '@tresjs/core'
import { ACESFilmicToneMapping } from 'three'
import type { TresContext } from '@tresjs/core'
import PerfumeScene from './PerfumeScene.vue'
import type { FragranceSwatch } from '../constants/fragrances'
import type { ScrollRigState } from '../composables/useScrollChoreography'

defineProps<{
  swatch: FragranceSwatch
  scrollRig: ScrollRigState
  reducedMotion: boolean
  touchOrbitLocked: boolean
}>()

const emit = defineEmits<{
  ready: []
  'load-progress': [percent: number | null]
  'webgl-failed': []
}>()

let rendererReady = false
let modelReady = false
let attachedCanvas: HTMLCanvasElement | null = null
let contextLostTimer: ReturnType<typeof setTimeout> | null = null

function checkFullyReady() {
  if (rendererReady && modelReady) {
    emit('ready')
  }
}

function clearContextLostTimer() {
  if (contextLostTimer !== null) {
    clearTimeout(contextLostTimer)
    contextLostTimer = null
  }
}

function handleContextLost(event: Event) {
  // Prevent default so the browser can restore the WebGL context if loss is transient
  event.preventDefault()
  clearContextLostTimer()
  contextLostTimer = setTimeout(() => {
    emit('webgl-failed')
  }, 3000)
}

function handleContextRestored() {
  clearContextLostTimer()
}

function handleRendererError() {
  emit('webgl-failed')
}

function handleCanvasReady(ctx: TresContext) {
  const domElement = ctx?.renderer?.instance?.domElement
  if (domElement instanceof HTMLCanvasElement) {
    attachedCanvas = domElement
    attachedCanvas.addEventListener('webglcontextlost', handleContextLost)
    attachedCanvas.addEventListener('webglcontextrestored', handleContextRestored)
  }
  rendererReady = true
  checkFullyReady()
}

function handleModelReady() {
  modelReady = true
  checkFullyReady()
}

onBeforeUnmount(() => {
  clearContextLostTimer()
  attachedCanvas?.removeEventListener('webglcontextlost', handleContextLost)
  attachedCanvas?.removeEventListener('webglcontextrestored', handleContextRestored)
  attachedCanvas = null
})
</script>

<template>
  <TresCanvas
    window-size
    :dpr="[1, 2]"
    clear-color="#ebe6df"
    :tone-mapping="ACESFilmicToneMapping"
    :tone-mapping-exposure="1.05"
    antialias
    :style="{
      width: '100%',
      height: '100%',
      touchAction: touchOrbitLocked ? 'none' : 'pan-y',
    }"
    @ready="handleCanvasReady"
    @error="handleRendererError"
  >
    <PerfumeScene
      :swatch="swatch"
      :scroll-rig="scrollRig"
      :reduced-motion="reducedMotion"
      :touch-orbit-locked="touchOrbitLocked"
      @model-progress="emit('load-progress', $event)"
      @model-ready="handleModelReady"
    />
  </TresCanvas>
</template>
