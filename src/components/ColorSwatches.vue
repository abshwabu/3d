<script setup lang="ts">
import type { FragranceSwatch } from '../constants/fragrances'

const props = defineProps<{
  swatches: FragranceSwatch[]
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [id: string]
}>()

const activeSwatch = () =>
  props.swatches.find((swatch) => swatch.id === props.modelValue) ?? props.swatches[0]
</script>

<template>
  <aside
    class="swatch-dock"
    aria-label="Fragrance liquid colour"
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
    </div>
  </aside>
</template>

<style scoped>
.swatch-dock {
  position: fixed;
  left: 50%;
  bottom: max(24px, env(safe-area-inset-bottom));
  transform: translateX(-50%);
  z-index: 10;
  pointer-events: auto;
  touch-action: manipulation;
}

.swatch-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 16px 6px 8px;
  border-radius: 999px;
  background: rgba(255, 252, 247, 0.78);
  border: 1px solid rgba(74, 62, 51, 0.12);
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

.swatch-button:focus-visible {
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
  margin: 0 6px 0 4px;
  background: rgba(74, 62, 51, 0.16);
}

.swatch-label {
  min-width: 52px;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 13px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #352d26;
  user-select: none;
}
</style>
