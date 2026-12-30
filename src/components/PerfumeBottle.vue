<script setup lang="ts">
import { onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import { useLoop } from '@tresjs/core'
import { CanvasTexture, Color, SRGBColorSpace } from 'three'
import type { Group, MeshPhysicalMaterial } from 'three'
import { HAS_PRODUCT_MODEL, PRODUCT_MODEL_URL } from 'virtual:product-model'
import { loadProductModel } from '../utils/loadProductModel'
import type { LoadedProductModel } from '../utils/loadProductModel'
import type { ScrollRigState } from '../composables/useScrollChoreography'

const props = defineProps<{
  liquidColor: string
  meniscusColor: string
  attenuationColor: string
  paused: boolean
  reducedMotion: boolean
  scrollRig: ScrollRigState
}>()

const emit = defineEmits<{
  'model-progress': [percent: number | null]
  'model-ready': []
}>()

const IDLE_ROTATION_SPEED = 0.22

const bottleRef = shallowRef<Group | null>(null)
const loadedModel = shallowRef<LoadedProductModel | null>(null)
const usePrimitives = shallowRef(!HAS_PRODUCT_MODEL)

const liquidMaterialRef = shallowRef<MeshPhysicalMaterial | null>(null)
const meniscusMaterialRef = shallowRef<MeshPhysicalMaterial | null>(null)
const bodyGlassMaterialRef = shallowRef<MeshPhysicalMaterial | null>(null)
const shoulderGlassMaterialRef = shallowRef<MeshPhysicalMaterial | null>(null)

const initialLiquidColor = props.liquidColor
const initialMeniscusColor = props.meniscusColor
const initialAttenuationColor = props.attenuationColor

const targetLiquidColor = new Color(props.liquidColor)
const targetMeniscusColor = new Color(props.meniscusColor)
const targetAttenuationColor = new Color(props.attenuationColor)

let idleRotationY = 0
let currentRotationSpeed = props.reducedMotion ? 0 : IDLE_ROTATION_SPEED
let isUnmounted = false

watch(
  () => [props.liquidColor, props.meniscusColor, props.attenuationColor],
  ([liquid, meniscus, attenuation]) => {
    targetLiquidColor.set(liquid)
    targetMeniscusColor.set(meniscus)
    targetAttenuationColor.set(attenuation)
  },
)

watch(
  () => props.paused || props.reducedMotion,
  (shouldPause) => {
    if (shouldPause) {
      currentRotationSpeed = 0
    }
  },
)

function createLabelTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')

  if (ctx) {
    ctx.fillStyle = '#f8f4ec'
    ctx.fillRect(0, 0, 512, 512)

    ctx.strokeStyle = '#b99c6b'
    ctx.lineWidth = 4
    ctx.strokeRect(26, 26, 460, 460)

    ctx.strokeStyle = '#d6c6a8'
    ctx.lineWidth = 1.5
    ctx.strokeRect(38, 38, 436, 436)

    ctx.fillStyle = '#2b2520'
    ctx.textAlign = 'center'

    ctx.font = '500 22px Georgia, "Times New Roman", serif'
    ctx.fillText('MAISON LUMIÈRE', 256, 148)

    ctx.fillStyle = '#b99c6b'
    ctx.fillRect(216, 174, 80, 2)

    ctx.fillStyle = '#1f1a17'
    ctx.font = '400 58px Georgia, "Times New Roman", serif'
    ctx.fillText('N° 01', 256, 258)

    ctx.fillStyle = '#5c5248'
    ctx.font = '500 20px system-ui, -apple-system, sans-serif'
    ctx.fillText('EAU DE PARFUM', 256, 330)

    ctx.fillStyle = '#8b7f73'
    ctx.font = '400 16px system-ui, -apple-system, sans-serif'
    ctx.fillText('100 ML  ·  3.4 FL.OZ.', 256, 396)
  }

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

const labelTexture = shallowRef<CanvasTexture | null>(
  HAS_PRODUCT_MODEL ? null : createLabelTexture(),
)

onMounted(async () => {
  if (!HAS_PRODUCT_MODEL) {
    emit('model-ready')
    return
  }

  try {
    const model = await loadProductModel(PRODUCT_MODEL_URL, (percent) => {
      if (!isUnmounted) {
        emit('model-progress', percent)
      }
    })

    if (isUnmounted) {
      model.dispose()
      return
    }

    loadedModel.value = model
    usePrimitives.value = false
    emit('model-progress', 100)
  } catch {
    // Gracefully fall back to the primitive bottle if product.glb cannot be loaded or parsed
    if (!isUnmounted) {
      labelTexture.value = labelTexture.value ?? createLabelTexture()
      usePrimitives.value = true
    }
  } finally {
    if (!isUnmounted) {
      emit('model-ready')
    }
  }
})

onBeforeUnmount(() => {
  isUnmounted = true
  labelTexture.value?.dispose()
  labelTexture.value = null
  loadedModel.value?.dispose()
  loadedModel.value = null
})

const { onBeforeRender } = useLoop()

onBeforeRender(({ delta }) => {
  const safeDelta = Math.min(delta, 0.1)
  const rig = props.scrollRig

  if (bottleRef.value) {
    if (!props.paused && !props.reducedMotion) {
      const speedFactor = 1 - Math.exp(-safeDelta * 3.5)
      currentRotationSpeed += (IDLE_ROTATION_SPEED - currentRotationSpeed) * speedFactor
      idleRotationY += safeDelta * currentRotationSpeed
    }

    const transformFactor = props.reducedMotion ? 1 : 1 - Math.exp(-safeDelta * 8)

    bottleRef.value.position.x += (rig.bottleX - bottleRef.value.position.x) * transformFactor
    bottleRef.value.position.y += (rig.bottleY - bottleRef.value.position.y) * transformFactor
    bottleRef.value.position.z += (rig.bottleZ - bottleRef.value.position.z) * transformFactor
    bottleRef.value.rotation.y = rig.bottleRotY + idleRotationY
    bottleRef.value.rotation.z += (rig.bottleTiltZ - bottleRef.value.rotation.z) * transformFactor
  }

  // Smooth exponential color interpolation (instant when user prefers reduced motion)
  const colorFactor = props.reducedMotion ? 1 : 1 - Math.exp(-safeDelta * 5.5)

  if (loadedModel.value) {
    for (const mat of loadedModel.value.tintableMaterials) {
      mat.color.lerp(targetLiquidColor, colorFactor)
    }
  } else {
    liquidMaterialRef.value?.color.lerp(targetLiquidColor, colorFactor)
    meniscusMaterialRef.value?.color.lerp(targetMeniscusColor, colorFactor)
    bodyGlassMaterialRef.value?.attenuationColor.lerp(targetAttenuationColor, colorFactor)
    shoulderGlassMaterialRef.value?.attenuationColor.lerp(targetAttenuationColor, colorFactor)
  }
})
</script>

<template>
  <TresGroup
    ref="bottleRef"
    :position="[scrollRig.bottleX, scrollRig.bottleY, scrollRig.bottleZ]"
  >
    <!-- Loaded /public/models/product.glb (with Draco decompression) when present -->
    <primitive v-if="loadedModel" :object="loadedModel.scene" />

    <!-- Fallback primitive perfume bottle when product.glb is not provided -->
    <template v-else-if="usePrimitives">
      <!-- Heavy solid crystal base -->
      <TresMesh :position="[0, 0.13, 0]">
        <TresCylinderGeometry :args="[0.69, 0.65, 0.26, 64]" />
        <TresMeshPhysicalMaterial
          color="#f3ece2"
          :transmission="0.92"
          :roughness="0.05"
          :metalness="0"
          :ior="1.52"
          :thickness="1.2"
          :clearcoat="1"
          :clearcoat-roughness="0.03"
          attenuation-color="#e4d4be"
          :attenuation-distance="1.9"
          :env-map-intensity="1.5"
        />
      </TresMesh>

      <!-- Main outer glass flacon body -->
      <TresMesh :position="[0, 0.99, 0]">
        <TresCylinderGeometry :args="[0.72, 0.69, 1.46, 64]" />
        <TresMeshPhysicalMaterial
          ref="bodyGlassMaterialRef"
          color="#ffffff"
          :transmission="0.96"
          :roughness="0.03"
          :metalness="0"
          :ior="1.52"
          :thickness="0.85"
          :clearcoat="1"
          :clearcoat-roughness="0.025"
          :attenuation-color="initialAttenuationColor"
          :attenuation-distance="2.6"
          :env-map-intensity="1.55"
        />
      </TresMesh>

      <!-- Sculpted glass shoulder dome -->
      <TresMesh :position="[0, 1.72, 0]" :scale="[1, 0.34, 1]">
        <TresSphereGeometry :args="[0.72, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.5]" />
        <TresMeshPhysicalMaterial
          ref="shoulderGlassMaterialRef"
          color="#ffffff"
          :transmission="0.96"
          :roughness="0.03"
          :metalness="0"
          :ior="1.52"
          :thickness="0.65"
          :clearcoat="1"
          :clearcoat-roughness="0.025"
          :attenuation-color="initialAttenuationColor"
          :attenuation-distance="2.6"
          :env-map-intensity="1.55"
        />
      </TresMesh>

      <!-- Glass bottle neck -->
      <TresMesh :position="[0, 1.94, 0]">
        <TresCylinderGeometry :args="[0.23, 0.27, 0.22, 48]" />
        <TresMeshPhysicalMaterial
          color="#ffffff"
          :transmission="0.94"
          :roughness="0.045"
          :metalness="0"
          :ior="1.52"
          :thickness="0.35"
          :clearcoat="1"
          :clearcoat-roughness="0.03"
          :env-map-intensity="1.4"
        />
      </TresMesh>

      <!-- Inner fragrance liquid (opaque so it refracts cleanly through the outer glass) -->
      <TresMesh :position="[0, 0.87, 0]">
        <TresCylinderGeometry :args="[0.60, 0.57, 1.16, 48]" />
        <TresMeshPhysicalMaterial
          ref="liquidMaterialRef"
          :color="initialLiquidColor"
          :roughness="0.1"
          :metalness="0.06"
          :clearcoat="1"
          :clearcoat-roughness="0.05"
          :ior="1.36"
          :env-map-intensity="1.15"
        />
      </TresMesh>

      <!-- Liquid surface meniscus -->
      <TresMesh :position="[0, 1.452, 0]" :rotation="[-Math.PI / 2, 0, 0]">
        <TresCircleGeometry :args="[0.598, 48]" />
        <TresMeshPhysicalMaterial
          ref="meniscusMaterialRef"
          :color="initialMeniscusColor"
          :roughness="0.05"
          :metalness="0.1"
          :clearcoat="1"
        />
      </TresMesh>

      <!-- Internal atomizer dip tube -->
      <TresMesh :position="[0.02, 1.07, 0]" :rotation="[0, 0, 0.04]">
        <TresCylinderGeometry :args="[0.017, 0.017, 1.62, 16]" />
        <TresMeshStandardMaterial
          color="#ece7df"
          :roughness="0.3"
          :metalness="0.05"
        />
      </TresMesh>

      <!-- Curved minimalist paper label on the front face -->
      <TresMesh v-if="labelTexture" :position="[0, 1.02, 0]" :render-order="2">
        <TresCylinderGeometry
          :args="[0.726, 0.713, 0.68, 48, 1, true, -0.5, 1.0]"
        />
        <TresMeshStandardMaterial
          :map="labelTexture"
          :roughness="0.88"
          :metalness="0.02"
          :transparent="true"
          :opacity="1"
        />
      </TresMesh>

      <!-- Brushed champagne-gold collar -->
      <TresMesh :position="[0, 2.09, 0]">
        <TresCylinderGeometry :args="[0.25, 0.27, 0.14, 48]" />
        <TresMeshStandardMaterial
          color="#d7bc8a"
          :metalness="0.92"
          :roughness="0.22"
          :env-map-intensity="1.2"
        />
      </TresMesh>

      <!-- Gold collar accent ring -->
      <TresMesh :position="[0, 2.02, 0]" :rotation="[Math.PI / 2, 0, 0]">
        <TresTorusGeometry :args="[0.268, 0.014, 20, 48]" />
        <TresMeshStandardMaterial
          color="#e2c999"
          :metalness="0.95"
          :roughness="0.16"
          :env-map-intensity="1.3"
        />
      </TresMesh>

      <!-- Metallic atomizer sprayer head -->
      <TresMesh :position="[0, 2.24, 0]">
        <TresCylinderGeometry :args="[0.155, 0.155, 0.2, 40]" />
        <TresMeshStandardMaterial
          color="#dec494"
          :metalness="0.94"
          :roughness="0.18"
          :env-map-intensity="1.25"
        />
      </TresMesh>

      <!-- Tiny recessed spray nozzle on the atomizer -->
      <TresMesh :position="[0, 2.25, 0.152]" :rotation="[Math.PI / 2, 0, 0]">
        <TresCylinderGeometry :args="[0.026, 0.026, 0.02, 20]" />
        <TresMeshStandardMaterial
          color="#2a2420"
          :metalness="0.3"
          :roughness="0.5"
        />
      </TresMesh>

      <!-- Translucent smoked-crystal overcap -->
      <TresMesh :position="[0, 2.41, 0]">
        <TresCylinderGeometry :args="[0.31, 0.295, 0.5, 48]" />
        <TresMeshPhysicalMaterial
          color="#473c35"
          :transmission="0.72"
          :roughness="0.06"
          :metalness="0.04"
          :ior="1.5"
          :thickness="0.5"
          :clearcoat="1"
          :clearcoat-roughness="0.04"
          attenuation-color="#2b221c"
          :attenuation-distance="0.9"
          :env-map-intensity="1.35"
        />
      </TresMesh>

      <!-- Beveled top rim of the overcap -->
      <TresMesh :position="[0, 2.66, 0]" :rotation="[Math.PI / 2, 0, 0]">
        <TresTorusGeometry :args="[0.292, 0.018, 20, 48]" />
        <TresMeshPhysicalMaterial
          color="#473c35"
          :transmission="0.7"
          :roughness="0.05"
          :metalness="0.04"
          :ior="1.5"
          :thickness="0.25"
          :clearcoat="1"
          :clearcoat-roughness="0.03"
          :env-map-intensity="1.4"
        />
      </TresMesh>
    </template>
  </TresGroup>
</template>
