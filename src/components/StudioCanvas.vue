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
  'webgl-lost': []
}>()

let rendererReady = false
let modelReady = false
let attachedCanvas: HTMLCanvasElement | null = null

function checkFullyReady() {
  if (rendererReady && modelReady) {
    emit('ready')
  }
}

function handleContextLost(event: Event) {
  event.preventDefault()
  emit('webgl-lost')
}

function handleCanvasReady(ctx: TresContext) {
  const domElement = ctx?.renderer?.instance?.domElement
  if (domElement instanceof HTMLCanvasElement) {
    attachedCanvas = domElement
    attachedCanvas.addEventListener('webglcontextlost', handleContextLost)
  }
  rendererReady = true
  checkFullyReady()
}

function handleModelReady() {
  modelReady = true
  checkFullyReady()
}

onBeforeUnmount(() => {
  attachedCanvas?.removeEventListener('webglcontextlost', handleContextLost)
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
    @ready="handleCanvasReady"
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
