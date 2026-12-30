<script setup lang="ts">
defineProps<{
  progress: number | null
  label?: string
}>()
</script>

<template>
  <div
    class="scene-loader"
    role="status"
    aria-live="polite"
  >
    <div class="loader-card">
      <p class="loader-brand">Maison Lumière</p>
      <div class="loader-track" aria-hidden="true">
        <div
          v-if="progress !== null"
          class="loader-bar loader-bar--determinate"
          :style="{ width: `${progress}%` }"
        />
        <div v-else class="loader-bar loader-bar--indeterminate" />
      </div>
      <p class="loader-status">
        {{
          progress !== null
            ? `${label ?? 'Loading 3D studio'} · ${progress}%`
            : `${label ?? 'Loading 3D studio'}…`
        }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.scene-loader {
  position: fixed;
  inset: 0;
  z-index: 15;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(235, 230, 223, 0.86);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  pointer-events: none;
}

.loader-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  min-width: 220px;
  padding: 20px 26px;
  border-radius: 16px;
  background: rgba(255, 252, 247, 0.82);
  border: 1px solid rgba(62, 52, 42, 0.1);
  box-shadow: 0 12px 32px rgba(42, 34, 26, 0.07);
}

.loader-brand {
  margin: 0;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 13px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #352d26;
}

.loader-track {
  position: relative;
  width: 168px;
  height: 2px;
  border-radius: 999px;
  background: rgba(62, 52, 42, 0.14);
  overflow: hidden;
}

.loader-bar {
  height: 100%;
  border-radius: 999px;
  background: #2f2720;
}

.loader-bar--determinate {
  transition: width 0.2s ease-out;
}

.loader-bar--indeterminate {
  width: 42%;
  animation: loader-slide 1.25s ease-in-out infinite;
}

.loader-status {
  margin: 0;
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #776859;
}

@keyframes loader-slide {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(340%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .loader-bar--indeterminate {
    width: 65%;
    animation: none;
  }

  .loader-bar--determinate {
    transition: none;
  }
}
</style>
