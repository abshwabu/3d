<script setup lang="ts">
import { Environment, Lightformer } from '@tresjs/cientos'
</script>

<template>
  <!-- Soft studio environment reflections built entirely from local lightformers -->
  <Suspense>
    <Environment :frames="3" :resolution="256" :environment-intensity="0.95">
      <!-- Overhead softbox -->
      <Lightformer
        form="rect"
        :intensity="2.4"
        color="#fffaf2"
        :position="[0, 7, 0]"
        :rotation="[Math.PI / 2, 0, 0]"
        :scale="[10, 6, 1]"
      />
      <!-- Left vertical studio strip light for crisp glass specular edge -->
      <Lightformer
        form="rect"
        :intensity="3.2"
        color="#ffffff"
        :position="[-6, 2.5, 2.5]"
        :rotation="[0, Math.PI / 2.6, 0]"
        :scale="[2.2, 7.5, 1]"
      />
      <!-- Right warm-neutral fill softbox -->
      <Lightformer
        form="rect"
        :intensity="2.2"
        color="#fff2df"
        :position="[6.5, 2.2, 2]"
        :rotation="[0, -Math.PI / 2.5, 0]"
        :scale="[3.5, 6.5, 1]"
      />
      <!-- Subtle dark negative-fill studio flags to define glass silhouettes -->
      <Lightformer
        form="rect"
        :intensity="0.35"
        color="#2a231e"
        :position="[-5.5, 1.5, -2.5]"
        :rotation="[0, Math.PI / 3, 0]"
        :scale="[3, 7, 1]"
      />
      <Lightformer
        form="rect"
        :intensity="0.35"
        color="#2a231e"
        :position="[5.5, 1.5, -2.5]"
        :rotation="[0, -Math.PI / 3, 0]"
        :scale="[3, 7, 1]"
      />
      <!-- Back rim panel to illuminate glass silhouette and amber liquid -->
      <Lightformer
        form="ring"
        :intensity="1.8"
        color="#fff6e8"
        :position="[0, 2.8, -6]"
        :rotation="[0, 0, 0]"
        :scale="[5.5, 5.5, 1]"
      />
      <!-- Subtle cool-warm studio bounce card below -->
      <Lightformer
        form="circle"
        :intensity="0.7"
        color="#ebe5dc"
        :position="[0, -3.5, 0]"
        :rotation="[-Math.PI / 2, 0, 0]"
        :scale="[12, 12, 1]"
      />
    </Environment>
  </Suspense>

  <!-- Soft ambient hemisphere fill -->
  <TresHemisphereLight
    :args="['#fffdf9', '#d9d1c7', 0.7]"
  />

  <!-- Primary warm-white studio key light -->
  <TresDirectionalLight
    :position="[4.5, 6.5, 4.5]"
    :intensity="1.5"
    color="#fff8ee"
  />

  <!-- Gentle cool fill light to soften contrast -->
  <TresDirectionalLight
    :position="[-5, 3.5, 2.5]"
    :intensity="0.7"
    color="#eef4ff"
  />

  <!-- Back rim light to accentuate the glass shoulders and cap -->
  <TresDirectionalLight
    :position="[-1.5, 4.5, -5]"
    :intensity="1.1"
    color="#fff0d9"
  />
</template>
