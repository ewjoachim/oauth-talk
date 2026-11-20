<script setup lang="ts">
import { useSlideContext } from "@slidev/client";

const { $clicks } = useSlideContext();
</script>

<template>
  <div class="tokens">
    <div class="kicker">Two tokens</div>
    <h2>One travels a lot, one stays home</h2>

    <div class="rows">
      <div class="row">
        <div class="card access">
          <span class="stripe" />
          <span class="name">ACCESS TOKEN</span>
          <span class="life">1 hour</span>
        </div>
        <div class="trips many">
          <span v-for="i in 6" :key="i" class="trip" :style="{ animationDelay: `${i * 0.35}s` }" />
        </div>
        <RoleChip role="api" class="target">VisitStats API</RoleChip>
      </div>

      <div class="row reveal" :class="{ on: $clicks >= 1 }">
        <div class="card refresh">
          <span class="stripe" />
          <span class="name">REFRESH TOKEN</span>
          <span class="life">90 days</span>
        </div>
        <div class="trips">
          <span class="trip once" />
        </div>
        <RoleChip role="as" class="target">VisitStats authorization server</RoleChip>
      </div>
    </div>

    <div class="bearer reveal" :class="{ on: $clicks >= 2 }">
      <pre><span class="method">GET</span> /v1/visits
Authorization: <mark>Bearer eyJhbGciOiJSUzI1NiIs…</mark></pre>
      <div class="cash reveal" :class="{ on: $clicks >= 3 }">
        <span class="approx">≈</span>
        <svg viewBox="0 0 220 110" aria-hidden="true">
          <rect x="4" y="4" width="212" height="102" rx="10" />
          <circle cx="110" cy="55" r="28" />
          <text x="110" y="66" text-anchor="middle">€</text>
          <text x="22" y="32">50</text>
          <text x="174" y="96">50</text>
        </svg>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tokens {
  position: absolute;
  inset: 0;
  padding: 90px 120px;
  display: flex;
  flex-direction: column;
}

h2 {
  margin: 8px 0 56px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 68px;
  line-height: 1.05;
}

.rows {
  display: grid;
  gap: 40px;
}

.row {
  display: grid;
  grid-template-columns: 300px 1fr auto;
  align-items: center;
  gap: 40px;
}

.card {
  position: relative;
  height: 150px;
  border-radius: 18px;
  padding: 20px 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  color: #fff;
}

.card.access {
  background: linear-gradient(135deg, #7d4ad6, #4b2c8f);
  box-shadow: 0 24px 50px -24px rgba(169, 115, 255, 0.7);
}

.card.refresh {
  background: linear-gradient(135deg, #3f8f6b, #1f5a44);
}

.stripe {
  position: absolute;
  top: 22px;
  left: 0;
  right: 0;
  height: 30px;
  background: #15111f;
}

.name {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 26px;
  letter-spacing: 0.04em;
}

.life {
  font-family: var(--font-mono);
  font-size: 22px;
  opacity: 0.85;
}

.trips {
  position: relative;
  height: 4px;
  border-radius: 2px;
  background: var(--surface-2);
}

.trip {
  position: absolute;
  top: -7px;
  left: 0;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--role-api);
  animation: travel 2.1s linear infinite;
}

.trip.once {
  background: var(--role-as);
  animation-duration: 6s;
}

@keyframes travel {
  from {
    left: 0;
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  to {
    left: calc(100% - 18px);
    opacity: 0;
  }
}

.target {
  font-size: 28px;
  font-weight: 600;
}

.bearer {
  margin-top: 64px;
  display: flex;
  align-items: center;
  gap: 48px;
}

pre {
  margin: 0;
  padding: 26px 32px;
  border-radius: 18px;
  background: var(--surface-2);
  border: 2px solid var(--border);
  font-family: var(--font-mono);
  font-size: 28px;
  line-height: 1.55;
  color: var(--text);
}

.method {
  font-weight: 700;
}

mark {
  background: rgba(169, 115, 255, 0.18);
  color: var(--accent-pale);
  border-radius: 4px;
}

.cash {
  display: flex;
  align-items: center;
  gap: 36px;
}

.approx {
  font-family: var(--font-display);
  font-size: 72px;
  color: var(--muted);
}

.cash svg {
  width: 260px;
  height: 130px;
}

.cash rect {
  fill: #2f5a3f;
  stroke: #7fc79a;
  stroke-width: 4;
}

.cash circle {
  fill: none;
  stroke: #7fc79a;
  stroke-width: 4;
}

.cash text {
  fill: #b8f2c8;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 26px;
}

@media (prefers-reduced-motion: reduce) {
  .trip {
    animation: none;
  }
}
</style>
