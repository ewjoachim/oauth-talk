<script setup lang="ts">
import { computed } from "vue";
import { TIMELINE } from "../data/timeline";

const props = defineProps<{ reached: number; future?: boolean; questions?: boolean; arriving?: number; play?: boolean }>();

const progress = computed(() => {
  if (props.reached <= 1) return 0;
  return (props.reached - 1) / (TIMELINE.length - 1);
});

function state(i: number) {
  if (i === props.arriving) return "arriving";
  if (i < props.reached) return "lit";
  return props.future ? "ghost" : "hidden";
}
</script>

<template>
  <div class="timeline" :style="{ '--progress': progress }">
    <div class="rail" />
    <div class="rail-fill" />
    <div v-for="(entry, i) in TIMELINE" :key="entry.name" class="entry" :class="[state(i), { play }]">
      <span class="year">{{ entry.year }}</span>
      <span class="dot" />
      <span v-if="state(i) === 'arriving'" class="name"><span class="unknown">?</span><span class="known">{{ entry.name }}</span></span>
      <span v-else class="name">{{ state(i) === "ghost" ? "?" : entry.name }}</span>
      <span v-if="questions || state(i) === 'arriving'" class="question">{{ entry.question }}</span>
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

.name {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 30px;
  line-height: 1.15;
  color: var(--text);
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

.arriving .known,
.arriving .question {
  opacity: 0;
}

.arriving.play .dot {
  animation: light-up 0.9s 0.5s ease both;
}

.arriving.play .unknown {
  animation: fade-out 0.3s 0.9s ease both;
}

.arriving.play .known {
  animation: fade-in 0.5s 1.1s ease both;
}

.arriving.play .question {
  animation: fade-in 0.6s 1.6s ease both;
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
  .arriving.play .dot,
  .arriving.play .unknown,
  .arriving.play .known,
  .arriving.play .question {
    animation-duration: 0.01s;
  }
}
</style>
