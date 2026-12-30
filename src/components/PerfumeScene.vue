<script setup lang="ts">
import { ContactShadows, OrbitControls } from '@tresjs/cientos'
import StudioLighting from './StudioLighting.vue'
import PerfumeBottle from './PerfumeBottle.vue'
</script>

<template>
  <!-- Perspective camera framing the product in the studio -->
  <TresPerspectiveCamera
    :position="[0.9, 1.9, 5.2]"
    :fov="36"
    :near="0.1"
    :far="100"
    :look-at="[0, 1.25, 0]"
  />

  <!-- Smooth interactive studio camera controls -->
  <OrbitControls
    :target="[0, 1.25, 0]"
    :enable-damping="true"
    :damping-factor="0.05"
    :enable-pan="false"
    :min-distance="3"
    :max-distance="9"
    :min-polar-angle="0.25"
    :max-polar-angle="Math.PI / 2 - 0.04"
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

  <!-- Placeholder product: glass perfume bottle built from primitive shapes -->
  <PerfumeBottle />
</template>
