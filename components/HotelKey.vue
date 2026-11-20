<script setup lang="ts">
import { useSlideContext } from "@slidev/client";

const { $clicks } = useSlideContext();

const words = ["delegated", "scoped", "time-limited", "revocable"];
</script>

<template>
  <div class="hotel">
    <div class="kicker">How hotels solved it</div>
    <h2>The key card</h2>

    <div class="stage">
      <figure class="master" :class="{ crossed: $clicks >= 1, alone: $clicks === 0 }">
        <div class="card master-card">
          <span class="stripe" />
          <span class="room">MASTER</span>
          <span class="until">all doors</span>
        </div>
        <figcaption>master key</figcaption>
        <div class="tag">= the password</div>
        <span class="strike" />
      </figure>

      <div class="flow reveal" :class="{ on: $clicks >= 1 }">
        <figure>
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <path d="M40 150 A60 60 0 0 1 160 150" />
            <path d="M20 160 H180" />
            <path d="M100 90 V78 M88 74 H112" />
          </svg>
          <figcaption>front desk</figcaption>
          <div class="tag reveal" :class="{ on: $clicks >= 2 }">authorization server</div>
        </figure>

        <span class="arrow" aria-hidden="true">→</span>

        <figure>
          <div class="card">
            <span class="stripe" />
            <span class="room">ROOM 412</span>
            <span class="until">until Fri 11:00</span>
          </div>
          <figcaption>key card</figcaption>
          <div class="tag reveal" :class="{ on: $clicks >= 2 }">access token</div>
        </figure>

        <span class="arrow" aria-hidden="true">→</span>

        <figure>
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <rect x="50" y="18" width="100" height="170" rx="6" />
            <circle cx="128" cy="108" r="7" />
            <path d="M78 46 H122" />
          </svg>
          <figcaption>door 412</figcaption>
          <div class="tag reveal" :class="{ on: $clicks >= 2 }">API</div>
        </figure>
      </div>
    </div>

    <div class="words">
      <span v-for="(word, i) in words" :key="word" class="word reveal" :class="{ on: $clicks >= 3 }" :style="{ transitionDelay: `${i * 0.15}s` }">
        {{ word }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.hotel {
  position: absolute;
  inset: 0;
  padding: 90px 120px;
  display: flex;
  flex-direction: column;
}

h2 {
  margin: 8px 0 0;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 72px;
  line-height: 1;
}

.stage {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 80px;
}

figure {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

svg {
  width: 200px;
  height: 200px;
  fill: none;
  stroke: var(--accent-soft);
  stroke-width: 7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

figcaption {
  font-family: var(--font-display);
  font-size: 30px;
  font-weight: 500;
  color: var(--text);
}

.tag {
  padding: 6px 16px;
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--accent-pale);
  font-family: var(--font-mono);
  font-size: 22px;
  white-space: nowrap;
}

.master {
  position: relative;
  transition:
    opacity 0.6s ease,
    translate 0.8s cubic-bezier(0.65, 0, 0.35, 1);
}

.master.alone {
  translate: 690px 0;
  scale: 1.15;
}

.master.crossed {
  opacity: 0.55;
}

.master .strike {
  position: absolute;
  top: 96px;
  left: -30px;
  width: 360px;
  height: 8px;
  border-radius: 4px;
  background: var(--danger);
  rotate: -33deg;
  scale: 0 1;
  transform-origin: center;
  transition: scale 0.5s ease 0.2s;
}

.master.crossed .strike {
  scale: 1 1;
}

.flow {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 40px 48px;
  border: 2px solid var(--border);
  border-radius: 28px;
  background: rgba(33, 27, 50, 0.5);
}

.arrow {
  font-size: 56px;
  color: var(--muted);
  margin-bottom: 90px;
}

.card {
  position: relative;
  width: 300px;
  height: 200px;
  border-radius: 20px;
  background: linear-gradient(135deg, #7d4ad6, #4b2c8f);
  box-shadow: 0 24px 50px -20px rgba(169, 115, 255, 0.6);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 22px 26px;
  box-sizing: border-box;
  color: #fff;
}

.master-card {
  background: linear-gradient(135deg, #8a8796, #4a4757);
  box-shadow: none;
}

.stripe {
  position: absolute;
  top: 30px;
  left: 0;
  right: 0;
  height: 42px;
  background: #15111f;
}

.room {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 34px;
  letter-spacing: 0.04em;
}

.until {
  font-family: var(--font-mono);
  font-size: 20px;
  opacity: 0.85;
}

.words {
  display: flex;
  justify-content: center;
  gap: 28px;
}

.word {
  padding: 14px 34px;
  border-radius: 999px;
  border: 2px solid var(--accent);
  background: rgba(169, 115, 255, 0.12);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 40px;
  color: var(--accent-pale);
}
</style>
