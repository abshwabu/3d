<script setup lang="ts">
import { onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useLoop } from '@tresjs/core'
import { ContactShadows, OrbitControls } from '@tresjs/cientos'
import { TOUCH, Vector3 } from 'three'
import type { PerspectiveCamera } from 'three'
import type { OrbitControls as ThreeOrbitControls } from 'three-stdlib'
import StudioLighting from './StudioLighting.vue'
import PerfumeBottle from './PerfumeBottle.vue'
import type { FragranceSwatch } from '../constants/fragrances'
import type { ScrollRigState } from '../composables/useScrollChoreography'

const props = defineProps<{
  swatch: FragranceSwatch
  scrollRig: ScrollRigState
  reducedMotion: boolean
  touchOrbitLocked: boolean
}>()

const cameraRef = shallowRef<PerspectiveCamera | null>(null)
const controlsRef = shallowRef<{ instance: ThreeOrbitControls | null } | null>(null)

const isInteracting = ref(false)
let resumeTimeout: ReturnType<typeof setTimeout> | null = null
let scrollDrivenCam = true
let lastScrollVersion = props.scrollRig.scrollVersion

const desiredCamPos = new Vector3()
const desiredTarget = new Vector3()

const touchConfig = {
  ONE: TOUCH.ROTATE,
}

function syncCanvasTouchAction() {
  const controls = controlsRef.value?.instance
  if (controls?.domElement) {
    // Allow native vertical touch scrolling (`pan-y`) while horizontal touch drags orbit the bottle.
    // Toggling `touchOrbitLocked` switches to `none` for full 2D vertical + horizontal touch tilt.
    controls.domElement.style.touchAction = props.touchOrbitLocked ? 'none' : 'pan-y'
  }
}

watch(
  () => [controlsRef.value?.instance, props.touchOrbitLocked] as const,
  () => {
    syncCanvasTouchAction()
  },
  { immediate: true },
)

function handleControlsStart() {
  if (resumeTimeout !== null) {
    clearTimeout(resumeTimeout)
    resumeTimeout = null
  }
  isInteracting.value = true
  scrollDrivenCam = false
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

const { onBeforeRender } = useLoop()

onBeforeRender(({ delta }) => {
  const camera = cameraRef.value
  const controls = controlsRef.value?.instance
  if (!camera || !controls) return

  // Re-ensure touchAction stays synced after controls connect
  const expectedTouchAction = props.touchOrbitLocked ? 'none' : 'pan-y'
  if (controls.domElement && controls.domElement.style.touchAction !== expectedTouchAction) {
    controls.domElement.style.touchAction = expectedTouchAction
  }

  const rig = props.scrollRig

  // When GSAP ScrollTrigger updates, hand camera travel back to scroll choreography
  if (rig.scrollVersion !== lastScrollVersion) {
    lastScrollVersion = rig.scrollVersion
    scrollDrivenCam = true
  }

  const safeDelta = Math.min(delta, 0.1)
  const lerpFactor = props.reducedMotion ? 1 : 1 - Math.exp(-safeDelta * 7)

  desiredTarget.set(rig.targetX, rig.targetY, rig.targetZ)
  controls.target.lerp(desiredTarget, lerpFactor)

  if (scrollDrivenCam && !isInteracting.value) {
    desiredCamPos.set(rig.camX, rig.camY, rig.camZ)
    camera.position.lerp(desiredCamPos, lerpFactor)
  }

  controls.update()
})
</script>

<template>
  <!-- Perspective camera framing the product across scroll sections -->
  <TresPerspectiveCamera
    ref="cameraRef"
    :position="[scrollRig.camX, scrollRig.camY, scrollRig.camZ]"
    :fov="36"
    :near="0.1"
    :far="100"
  />

  <!-- Drag-to-rotate controls (mouse + touch) with damping, limited vertical angle, and no zoom -->
  <OrbitControls
    ref="controlsRef"
    :target="[scrollRig.targetX, scrollRig.targetY, scrollRig.targetZ]"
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
    <TresCircleGeometry :args="[16, 64]" />
    <TresMeshStandardMaterial
      color="#e8e2da"
      :roughness="0.92"
      :metalness="0"
    />
  </TresMesh>

  <!-- Soft grounded contact shadow tracking the bottle across all scroll positions -->
  <TresGroup :position="[0, 0.002, 0]">
    <ContactShadows
      :opacity="0.52"
      :scale="7"
      :blur="2.1"
      :far="3.8"
      :resolution="512"
      color="#2f2720"
    />
  </TresGroup>

  <!-- Glass perfume bottle with scroll choreography, smooth colour transitions & pausable idle rotation -->
  <PerfumeBottle
    :liquid-color="swatch.liquidHex"
    :meniscus-color="swatch.meniscusHex"
    :attenuation-color="swatch.attenuationHex"
    :paused="isInteracting"
    :reduced-motion="reducedMotion"
    :scroll-rig="scrollRig"
  />
</template>
