<script setup lang="ts">
import type { FragranceSwatch } from '../constants/fragrances'

const props = defineProps<{
  swatches: FragranceSwatch[]
  modelValue: string
  touchOrbitLocked: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [id: string]
  'update:touchOrbitLocked': [locked: boolean]
}>()

const activeSwatch = () =>
  props.swatches.find((swatch) => swatch.id === props.modelValue) ?? props.swatches[0]
</script>

<template>
  <aside
    class="swatch-dock"
    aria-label="Fragrance controls"
    @pointerdown.stop
    @touchstart.stop
  >
    <div class="swatch-pill" role="group" aria-label="Liquid colour swatches">
      <button
        v-for="swatch in swatches"
        :key="swatch.id"
        type="button"
        class="swatch-button"
        :class="{ 'is-active': swatch.id === modelValue }"
        :aria-label="`Select ${swatch.name} liquid colour`"
        :aria-pressed="swatch.id === modelValue"
        @click="emit('update:modelValue', swatch.id)"
      >
        <span
          class="swatch-orb"
          :style="{ backgroundColor: swatch.swatchHex }"
        />
      </button>

      <span class="swatch-divider" aria-hidden="true" />
      <span class="swatch-label">{{ activeSwatch()?.name }}</span>

      <!-- Touch-friendly 3D inspect toggle so phone users can switch between scroll+spin and full 2D tilt -->
      <span class="swatch-divider touch-only" aria-hidden="true" />
      <button
        type="button"
        class="orbit-mode-button touch-only"
        :class="{ 'is-locked': touchOrbitLocked }"
        :aria-pressed="touchOrbitLocked"
        :aria-label="
          touchOrbitLocked
            ? 'Unlock page scrolling'
            : 'Lock scroll to inspect bottle in 3D'
        "
        @click="emit('update:touchOrbitLocked', !touchOrbitLocked)"
      >
        {{ touchOrbitLocked ? 'Scroll' : '3D Tilt' }}
      </button>
    </div>
  </aside>
</template>

<style scoped>
.swatch-dock {
  position: fixed;
  left: 50%;
  bottom: max(20px, env(safe-area-inset-bottom));
  transform: translateX(-50%);
  z-index: 20;
  pointer-events: auto;
  touch-action: manipulation;
}

.swatch-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px 6px 8px;
  border-radius: 999px;
  background: rgba(255, 252, 247, 0.82);
  border: 1px solid rgba(74, 62, 51, 0.13);
  box-shadow:
    0 10px 30px rgba(42, 34, 26, 0.08),
    0 2px 6px rgba(42, 34, 26, 0.05);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

.swatch-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: transparent;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.2s ease;
}

.swatch-button:hover {
  transform: scale(1.06);
}

.swatch-button:active {
  transform: scale(0.95);
}

.swatch-button:focus-visible,
.orbit-mode-button:focus-visible {
  outline: 2px solid #594b3e;
  outline-offset: 2px;
}

.swatch-orb {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  box-shadow:
    inset 0 2px 4px rgba(255, 255, 255, 0.45),
    inset 0 -2px 5px rgba(0, 0, 0, 0.22),
    0 1px 3px rgba(42, 34, 26, 0.18);
  transition:
    transform 0.22s ease,
    box-shadow 0.22s ease;
}

.swatch-button.is-active .swatch-orb {
  transform: scale(1.06);
  box-shadow:
    inset 0 2px 4px rgba(255, 255, 255, 0.5),
    inset 0 -2px 5px rgba(0, 0, 0, 0.22),
    0 0 0 2.5px #fffcf7,
    0 0 0 4.5px rgba(58, 48, 39, 0.72);
}

.swatch-divider {
  width: 1px;
  height: 20px;
  margin: 0 4px;
  background: rgba(74, 62, 51, 0.16);
}

.swatch-label {
  min-width: 50px;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 13px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #352d26;
  user-select: none;
}

.orbit-mode-button {
  height: 34px;
  padding: 0 12px;
  border: 1px solid rgba(53, 45, 38, 0.2);
  border-radius: 999px;
  background: transparent;
  color: #352d26;
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.04em;
  cursor: pointer;
  white-space: nowrap;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}

.orbit-mode-button.is-locked {
  background: #2f2720;
  border-color: #2f2720;
  color: #fffcf7;
}

.touch-only {
  display: none;
}

@media (hover: none) and (pointer: coarse), (max-width: 767px) {
  .touch-only {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .swatch-button,
  .swatch-orb,
  .orbit-mode-button {
    transition: none;
  }
}
</style>
