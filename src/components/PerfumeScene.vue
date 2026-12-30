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

const emit = defineEmits<{
  'model-progress': [percent: number | null]
  'model-ready': []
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

  const expectedTouchAction = props.touchOrbitLocked ? 'none' : 'pan-y'
  if (controls.domElement && controls.domElement.style.touchAction !== expectedTouchAction) {
    controls.domElement.style.touchAction = expectedTouchAction
  }

  const rig = props.scrollRig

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
  <TresPerspectiveCamera
    ref="cameraRef"
    :position="[scrollRig.camX, scrollRig.camY, scrollRig.camZ]"
    :fov="36"
    :near="0.1"
    :far="100"
  />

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

  <StudioLighting />

  <TresFog :args="['#ebe6df', 9, 22]" />

  <TresMesh :position="[0, -0.002, 0]" :rotation="[-Math.PI / 2, 0, 0]">
    <TresCircleGeometry :args="[16, 64]" />
    <TresMeshStandardMaterial
      color="#e8e2da"
      :roughness="0.92"
      :metalness="0"
    />
  </TresMesh>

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

  <PerfumeBottle
    :liquid-color="swatch.liquidHex"
    :meniscus-color="swatch.meniscusHex"
    :attenuation-color="swatch.attenuationHex"
    :paused="isInteracting"
    :reduced-motion="reducedMotion"
    :scroll-rig="scrollRig"
    @model-progress="emit('model-progress', $event)"
    @model-ready="emit('model-ready')"
  />
</template>
