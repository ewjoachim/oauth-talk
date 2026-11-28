<script setup lang="ts">
import { computed } from "vue";
import { TIMELINE } from "../data/timeline";

const props = defineProps<{ lit: number[]; future?: boolean; questions?: boolean; reveal?: boolean }>();

const last = computed(() => Math.max(-1, ...props.lit));

const progress = computed(() => Math.max(0, last.value) / (TIMELINE.length - 1));

const PILLS: Record<string, string> = {
  JWT: "var(--c-jwt)",
  JWKS: "var(--c-jwks)",
  PKCE: "var(--info)",
  BCP: "var(--c-bcp)",
  PRM: "var(--c-prm)",
  DCR: "var(--c-dcr)",
  CIMD: "var(--c-cimd)",
};

const parts = (name: string) => name.split(" · ").map((text) => ({ text, pill: PILLS[text] }));

function state(i: number) {
  if (props.lit.includes(i)) return props.reveal ? "arriving" : "lit";
  return props.future || i < last.value ? "ghost" : "hidden";
}
</script>

<template>
  <div class="timeline" :class="{ revealing: reveal }" :style="{ '--progress': progress }">
    <div class="rail" />
    <div class="rail-fill" />
    <div v-for="(entry, i) in TIMELINE" :key="entry.name" class="entry" :class="state(i)" :style="{ '--i': i }">
      <span class="year">{{ entry.year }}</span>
      <span class="dot" />
      <span v-if="state(i) === 'arriving'" class="name"><span class="unknown">?</span><span class="known"><template v-for="part in parts(entry.name)" :key="part.text"><TermPill v-if="part.pill" :color="part.pill">{{ part.text }}</TermPill><span v-else>{{ part.text }}</span></template></span></span>
      <span v-else-if="state(i) === 'ghost'" class="name">?</span>
      <span v-else class="name"><template v-for="part in parts(entry.name)" :key="part.text"><TermPill v-if="part.pill" :color="part.pill">{{ part.text }}</TermPill><span v-else>{{ part.text }}</span></template></span>
      <span v-if="questions" class="question">{{ entry.question }}</span>
    </div>
  </div>
</template>

<style scoped>
.timeline {
  --slot: 186px;
  --line-y: 62px;
  position: relative;
  display: flex;
  justify-content: space-between;
}

.rail,
.rail-fill {
  position: absolute;
  top: calc(var(--line-y) - 2px);
  left: calc(var(--slot) / 2);
  height: 4px;
  border-radius: 2px;
}

.rail {
  right: calc(var(--slot) / 2);
  background: var(--surface-2);
  opacity: 0;
  transition: opacity 0.6s ease;
}

.timeline:has(.ghost) .rail {
  opacity: 1;
}

.rail-fill {
  width: calc((100% - var(--slot)) * var(--progress));
  background: var(--accent);
  transition: width 0.8s cubic-bezier(0.65, 0, 0.35, 1);
}

.entry {
  position: relative;
  width: var(--slot);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  transition: opacity 0.6s ease;
}

.year {
  height: 40px;
  font-family: var(--font-mono);
  font-size: 26px;
  color: var(--muted);
}

.dot {
  width: 36px;
  height: 36px;
  margin: 4px 0 16px;
  border-radius: 50%;
  box-sizing: border-box;
  border: 4px solid var(--accent);
  background: var(--bg);
  transition:
    background 0.5s ease,
    box-shadow 0.5s ease;
}

.name,
.known {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: baseline;
  gap: 8px;
}

.name {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 30px;
  line-height: 1.15;
  color: var(--text);
  text-wrap: balance;
}

.name :deep(.term-pill) {
  font-family: var(--font-mono);
}

.question {
  margin-top: 8px;
  font-size: 21px;
  line-height: 1.3;
  color: var(--muted);
  text-wrap: balance;
}

.lit .dot {
  background: var(--accent);
  box-shadow: 0 0 22px rgba(169, 115, 255, 0.7);
}

.ghost .dot {
  border-color: var(--border);
  border-style: dashed;
}

.ghost .name {
  color: var(--border);
}

.hidden {
  opacity: 0;
}

.arriving .dot {
  border-color: var(--border);
  border-style: dashed;
}

.arriving .name {
  display: grid;
}

.arriving .name > * {
  grid-area: 1 / 1;
}

.arriving .unknown {
  color: var(--border);
}

.arriving .known {
  opacity: 0;
}

.arriving .dot {
  animation: light-up 0.9s calc(0.5s + var(--i) * 0.35s) ease both;
}

.arriving .unknown {
  animation: fade-out 0.3s calc(0.9s + var(--i) * 0.35s) ease both;
}

.arriving .known {
  animation: fade-in 0.5s calc(1.1s + var(--i) * 0.35s) ease both;
}

.revealing .rail-fill {
  animation: grow 2.8s 0.7s linear both;
}

@keyframes grow {
  from {
    width: 0;
  }
}

@keyframes light-up {
  50% {
    scale: 1.35;
  }
  to {
    border-style: solid;
    border-color: var(--accent);
    background: var(--accent);
    box-shadow: 0 0 22px rgba(169, 115, 255, 0.7);
  }
}

@keyframes fade-out {
  to {
    opacity: 0;
  }
}

@keyframes fade-in {
  to {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .arriving .dot,
  .arriving .unknown,
  .arriving .known,
  .revealing .rail-fill {
    animation-duration: 0.01s;
  }
}
</style>
