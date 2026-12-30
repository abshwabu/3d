<script setup lang="ts">
import { ref, watch } from 'vue'
import type { FragranceSwatch } from '../constants/fragrances'
import type { SectionId } from '../composables/useScrollChoreography'

const props = defineProps<{
  activeSwatch: FragranceSwatch
  activeSection: SectionId
}>()

const reserved = ref(false)

watch(
  () => props.activeSwatch.id,
  () => {
    reserved.value = false
  },
)

function handleReserve() {
  reserved.value = true
}

function scrollToSection(id: SectionId) {
  const el = document.getElementById(id)
  if (!el) return
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
}
</script>

<template>
  <!-- Subtle right-edge section indicator -->
  <nav
    class="section-nav"
    aria-label="Story sections"
    @pointerdown.stop
    @touchstart.stop
  >
    <button
      v-for="item in (['hero', 'details', 'cta'] as const)"
      :key="item"
      type="button"
      class="nav-dot"
      :class="{ 'is-active': activeSection === item }"
      :aria-label="`Jump to ${item} section`"
      :aria-current="activeSection === item ? 'true' : undefined"
      @click="scrollToSection(item)"
    />
  </nav>

  <!-- Section 1: Hero -->
  <section id="hero" class="story-section story-section--hero">
    <div class="copy-card">
      <p class="eyebrow">Maison Lumière</p>
      <h1 class="display-title">N° 01</h1>
      <p class="body-copy">
        Sculpted crystal, warm resin, and soft studio light — bottled in small batches.
      </p>
      <p class="interaction-hint">
        Drag to rotate &middot; Scroll to explore
      </p>
    </div>
  </section>

  <!-- Section 2: Details -->
  <section id="details" class="story-section story-section--details">
    <div class="copy-card copy-card--right">
      <p class="eyebrow">The Composition</p>
      <h2 class="section-title">Crafted to catch the light</h2>
      <p class="body-copy">
        A weighted crystal base refracts every note inside, finished with a brushed champagne-gold atomizer and smoked overcap.
      </p>
      <dl class="detail-list">
        <div class="detail-row">
          <dt>Vessel</dt>
          <dd>Thick-walled refractive glass</dd>
        </div>
        <div class="detail-row">
          <dt>Palette</dt>
          <dd>Amber, Damask Rose &amp; Botanical Vert</dd>
        </div>
        <div class="detail-row">
          <dt>Volume</dt>
          <dd>100 ml &middot; 3.4 fl. oz. Eau de Parfum</dd>
        </div>
      </dl>
    </div>
  </section>

  <!-- Section 3: Call to Action -->
  <section id="cta" class="story-section story-section--cta">
    <div class="copy-card">
      <p class="eyebrow">Limited Edition</p>
      <h2 class="section-title">Choose your signature</h2>
      <p class="body-copy">
        Select a fragrance shade below and reserve your numbered flacon in
        <strong>{{ activeSwatch.name }}</strong>.
      </p>
      <div
        class="cta-actions"
        @pointerdown.stop
        @touchstart.stop
      >
        <button
          type="button"
          class="cta-button"
          @click="handleReserve"
        >
          {{
            reserved
              ? `Reserved — N° 01 ${activeSwatch.name}`
              : `Reserve N° 01 ${activeSwatch.name} · $185`
          }}
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.section-nav {
  position: fixed;
  right: 24px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 20;
  display: flex;
  flex-direction: column;
  gap: 12px;
  pointer-events: auto;
}

.nav-dot {
  width: 10px;
  height: 10px;
  padding: 0;
  border-radius: 999px;
  border: 1.5px solid rgba(47, 39, 32, 0.42);
  background: transparent;
  cursor: pointer;
  transition:
    background-color 0.25s ease,
    transform 0.25s ease,
    border-color 0.25s ease;
}

.nav-dot.is-active {
  background: #2f2720;
  border-color: #2f2720;
  transform: scale(1.25);
}

.nav-dot:focus-visible,
.cta-button:focus-visible {
  outline: 2px solid #594b3e;
  outline-offset: 3px;
}

.story-section {
  position: relative;
  min-height: 100vh;
  min-height: 100svh;
  display: flex;
  align-items: center;
  padding: 96px clamp(24px, 7vw, 108px) 116px;
  pointer-events: none;
}

.story-section--details {
  justify-content: flex-end;
}

.copy-card {
  max-width: 380px;
  padding: 28px 30px;
  border-radius: 20px;
  background: rgba(246, 242, 236, 0.62);
  border: 1px solid rgba(62, 52, 42, 0.08);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: #26201b;
}

.eyebrow {
  margin: 0 0 10px;
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #7d6d5d;
}

.display-title {
  margin: 0 0 14px;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(44px, 6vw, 68px);
  font-weight: 400;
  line-height: 1.02;
  letter-spacing: -0.02em;
  color: #1f1915;
}

.section-title {
  margin: 0 0 14px;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(30px, 3.6vw, 42px);
  font-weight: 400;
  line-height: 1.12;
  color: #1f1915;
}

.body-copy {
  margin: 0;
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 15px;
  line-height: 1.6;
  color: #4a4037;
}

.interaction-hint {
  margin: 22px 0 0;
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #7a6b5c;
  animation: gentle-pulse 3.2s ease-in-out infinite;
}

.detail-list {
  margin: 20px 0 0;
  padding: 0;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 0;
  border-top: 1px solid rgba(62, 52, 42, 0.12);
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 13px;
}

.detail-row dt {
  color: #7a6b5c;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 11px;
  font-weight: 600;
}

.detail-row dd {
  margin: 0;
  color: #2c251f;
  text-align: right;
}

.cta-actions {
  margin-top: 24px;
  pointer-events: auto;
}

.cta-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 46px;
  padding: 12px 24px;
  border: none;
  border-radius: 999px;
  background: #2a221c;
  color: #faf6f0;
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
  touch-action: manipulation;
  transition:
    background-color 0.2s ease,
    transform 0.18s ease;
}

.cta-button:hover {
  background: #3f342b;
  transform: translateY(-1px);
}

.cta-button:active {
  transform: translateY(0);
}

@keyframes gentle-pulse {
  0%,
  100% {
    opacity: 0.58;
  }
  50% {
    opacity: 1;
  }
}

@media (max-width: 767px) {
  .section-nav {
    top: max(14px, env(safe-area-inset-top));
    right: 18px;
    transform: none;
    flex-direction: row;
    gap: 10px;
  }

  .story-section {
    align-items: flex-start;
    justify-content: center;
    padding: 44px 18px 110px;
  }

  .story-section--details,
  .story-section--cta {
    align-items: flex-end;
    padding-bottom: 104px;
  }

  .copy-card {
    width: 100%;
    max-width: 420px;
    padding: 20px 22px;
    background: rgba(246, 242, 236, 0.78);
  }

  .detail-row {
    font-size: 12px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .interaction-hint {
    animation: none;
    opacity: 0.82;
  }

  .nav-dot,
  .cta-button {
    transition: none;
  }
}
</style>
