<script setup lang="ts">
import type { FragranceSwatch } from '../constants/fragrances'

defineProps<{
  swatch: FragranceSwatch
}>()
</script>

<template>
  <div class="fallback-stage" role="img" :aria-label="`Maison Lumière N° 01 perfume bottle in ${swatch.name} (static preview)`">
    <div class="fallback-backdrop" />

    <div class="fallback-bottle-wrap">
      <svg
        class="fallback-bottle"
        viewBox="0 0 320 460"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="studioShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#2f2720" stop-opacity="0.34" />
            <stop offset="65%" stop-color="#2f2720" stop-opacity="0.1" />
            <stop offset="100%" stop-color="#2f2720" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="capGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#5a4f46" />
            <stop offset="28%" stop-color="#3c332c" />
            <stop offset="68%" stop-color="#2e2620" />
            <stop offset="86%" stop-color="#6e6258" />
            <stop offset="100%" stop-color="#3a312a" />
          </linearGradient>
          <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#bfa370" />
            <stop offset="30%" stop-color="#ecd8b1" />
            <stop offset="60%" stop-color="#c9ad78" />
            <stop offset="85%" stop-color="#f2e1be" />
            <stop offset="100%" stop-color="#b49661" />
          </linearGradient>
          <linearGradient id="glassShine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.52" />
            <stop offset="16%" stop-color="#ffffff" stop-opacity="0.12" />
            <stop offset="52%" stop-color="#ffffff" stop-opacity="0" />
            <stop offset="84%" stop-color="#ffffff" stop-opacity="0.22" />
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0.46" />
          </linearGradient>
        </defs>

        <!-- Soft studio contact shadow -->
        <ellipse cx="160" cy="422" rx="108" ry="20" fill="url(#studioShadow)" />

        <!-- Smoked crystal overcap -->
        <rect x="118" y="34" width="84" height="72" rx="10" fill="url(#capGrad)" />
        <rect x="128" y="40" width="8" height="60" rx="4" fill="#ffffff" fill-opacity="0.22" />

        <!-- Brushed champagne-gold collar -->
        <path d="M126 106H194L198 128H122L126 106Z" fill="url(#goldGrad)" />
        <rect x="120" y="126" width="80" height="5" rx="2.5" fill="#e5cd9f" />

        <!-- Outer glass flacon silhouette -->
        <path
          d="M124 131H196C228 131 248 152 248 184V386C248 408 232 420 208 420H112C88 420 72 408 72 386V184C72 152 92 131 124 131Z"
          fill="#f8f4ee"
          fill-opacity="0.65"
          stroke="#d7cec2"
          stroke-width="2"
        />

        <!-- Internal dip tube -->
        <line x1="160" y1="131" x2="165" y2="390" stroke="#e4ddd3" stroke-width="3.5" stroke-opacity="0.7" />

        <!-- Perfume liquid body (reacts smoothly to active swatch) -->
        <path
          class="liquid-fill"
          d="M84 214H236V376C236 392 224 402 206 402H114C96 402 84 392 84 376V214Z"
          :fill="swatch.liquidHex"
          fill-opacity="0.82"
        />
        <!-- Meniscus highlight -->
        <ellipse
          class="liquid-fill"
          cx="160"
          cy="214"
          rx="76"
          ry="7"
          :fill="swatch.meniscusHex"
          fill-opacity="0.9"
        />

        <!-- Glass refraction & studio softbox sheen -->
        <path
          d="M124 131H196C228 131 248 152 248 184V386C248 408 232 420 208 420H112C88 420 72 408 72 386V184C72 152 92 131 124 131Z"
          fill="url(#glassShine)"
        />
        <rect x="86" y="164" width="14" height="224" rx="7" fill="#ffffff" fill-opacity="0.32" />

        <!-- Minimalist front label -->
        <rect x="114" y="232" width="92" height="106" rx="2" fill="#f8f4ec" stroke="#c7b28a" stroke-width="1.2" />
        <rect x="119" y="237" width="82" height="96" rx="1" fill="none" stroke="#dfd2ba" stroke-width="0.8" />
        <text x="160" y="259" text-anchor="middle" fill="#3a322b" font-family="Georgia, serif" font-size="7.5" letter-spacing="1.4">
          MAISON LUMIÈRE
        </text>
        <line x1="146" y1="267" x2="174" y2="267" stroke="#b99c6b" stroke-width="1" />
        <text x="160" y="294" text-anchor="middle" fill="#1f1915" font-family="Georgia, serif" font-size="22">
          N° 01
        </text>
        <text x="160" y="313" text-anchor="middle" fill="#5e5449" font-family="system-ui, sans-serif" font-size="6.8" letter-spacing="1.2">
          EAU DE PARFUM
        </text>
        <text x="160" y="326" text-anchor="middle" fill="#8b7f73" font-family="system-ui, sans-serif" font-size="5.5" letter-spacing="0.8">
          100 ML · 3.4 FL.OZ.
        </text>
      </svg>

      <p class="fallback-badge">Static studio preview &middot; WebGL unavailable</p>
    </div>
  </div>
</template>

<style scoped>
.fallback-stage {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at 60% 42%, #f4efe8 0%, #ebe6df 58%, #e2dbd1 100%);
  overflow: hidden;
}

.fallback-backdrop {
  position: absolute;
  inset: auto 0 0;
  height: 38%;
  background: linear-gradient(180deg, rgba(232, 226, 218, 0) 0%, rgba(224, 216, 206, 0.72) 100%);
  pointer-events: none;
}

.fallback-bottle-wrap {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  transform: translateX(12vw);
}

.fallback-bottle {
  width: min(300px, 66vw);
  height: auto;
  filter: drop-shadow(0 14px 28px rgba(47, 39, 32, 0.08));
}

.liquid-fill {
  transition: fill 0.45s ease;
}

.fallback-badge {
  margin: 8px 0 0;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(255, 252, 247, 0.7);
  border: 1px solid rgba(62, 52, 42, 0.1);
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 11px;
  letter-spacing: 0.05em;
  color: #6b5d50;
}

@media (max-width: 767px) {
  .fallback-bottle-wrap {
    transform: translateX(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .liquid-fill {
    transition: none;
  }
}
</style>
