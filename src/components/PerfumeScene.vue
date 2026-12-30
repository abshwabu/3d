<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { ContactShadows, OrbitControls } from '@tresjs/cientos'
import { TOUCH } from 'three'
import StudioLighting from './StudioLighting.vue'
import PerfumeBottle from './PerfumeBottle.vue'
import type { FragranceSwatch } from '../constants/fragrances'

defineProps<{
  swatch: FragranceSwatch
}>()

const isInteracting = ref(false)
let resumeTimeout: ReturnType<typeof setTimeout> | null = null

const touchConfig = {
  ONE: TOUCH.ROTATE,
}

function handleControlsStart() {
  if (resumeTimeout !== null) {
    clearTimeout(resumeTimeout)
    resumeTimeout = null
  }
  isInteracting.value = true
}

function handleControlsEnd() {
  if (resumeTimeout !== null) {
    clearTimeout(resumeTimeout)
  }
  resumeTimeout = setTimeout(() => {
    isInteracting.value = false
    resumeTimeout = null
  }, 1200)
}

onBeforeUnmount(() => {
  if (resumeTimeout !== null) {
    clearTimeout(resumeTimeout)
  }
})
</script>

<template>
  <!-- Perspective camera framing the product in the studio -->
  <TresPerspectiveCamera
    :position="[0.95, 1.95, 5.8]"
    :fov="36"
    :near="0.1"
    :far="100"
    :look-at="[0, 1.12, 0]"
  />

  <!-- Drag-to-rotate controls (mouse + touch) with damping, limited vertical angle, and no zoom -->
  <OrbitControls
    :target="[0, 1.12, 0]"
    :enable-rotate="true"
    :enable-damping="true"
    :damping-factor="0.06"
    :rotate-speed="0.75"
    :enable-zoom="false"
    :enable-pan="false"
    :min-polar-angle="0.62"
    :max-polar-angle="Math.PI / 2 - 0.08"
    :touches="touchConfig"
    @start="handleControlsStart"
    @end="handleControlsEnd"
  />

  <!-- Soft studio lighting & local reflection environment -->
  <StudioLighting />

  <!-- Subtle atmospheric depth blending the studio horizon -->
  <TresFog :args="['#ebe6df', 9, 22]" />

  <!-- Seamless studio surface -->
  <TresMesh :position="[0, -0.002, 0]" :rotation="[-Math.PI / 2, 0, 0]">
    <TresCircleGeometry :args="[14, 64]" />
    <TresMeshStandardMaterial
      color="#e8e2da"
      :roughness="0.92"
      :metalness="0"
    />
  </TresMesh>

  <!-- Soft grounded contact shadow beneath the bottle -->
  <TresGroup :position="[0, 0.002, 0]">
    <ContactShadows
      :opacity="0.52"
      :scale="5.5"
      :blur="2.1"
      :far="3.6"
      :resolution="512"
      color="#2f2720"
    />
  </TresGroup>

  <!-- Glass perfume bottle with smooth liquid colour transitions & pausable idle rotation -->
  <PerfumeBottle
    :liquid-color="swatch.liquidHex"
    :meniscus-color="swatch.meniscusHex"
    :attenuation-color="swatch.attenuationHex"
    :paused="isInteracting"
  />
</template>
