<script setup lang="ts">
import { TresCanvas } from '@tresjs/core'
import { ACESFilmicToneMapping } from 'three'
import PerfumeScene from './components/PerfumeScene.vue'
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
      <PerfumeScene />
    </TresCanvas>
  </main>
</template>

<style scoped>
.studio-viewport {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}
</style>
