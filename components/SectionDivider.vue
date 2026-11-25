<script setup lang="ts">
import { SECTIONS } from "../data/sections";

defineProps<{ current: number }>();
</script>

<template>
  <div class="divider">
    <div
      v-for="(name, i) in SECTIONS"
      :key="name"
      class="section"
      :class="i + 1 < current ? 'past' : i + 1 === current ? 'current' : 'future'"
    >
      <span class="number">{{ i + 1 }}</span>
      <span class="name">{{ name }}</span>
      <span v-if="i + 1 < current" class="done">✓</span>
    </div>
  </div>
</template>

<style scoped>
.divider {
  position: absolute;
  inset: 0;
  padding: 0 160px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 18px;
}

.section {
  display: flex;
  align-items: baseline;
  gap: 28px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 44px;
  line-height: 1.15;
}

.number {
  flex: none;
  width: 90px;
  font-family: var(--font-mono);
  font-weight: 700;
  text-align: right;
}

.past {
  color: var(--muted);
}

.past .number {
  color: var(--muted);
}

.done {
  font-size: 0.7em;
  color: var(--back);
}

.future {
  color: #6a6185;
}

.current {
  margin: 20px 0;
  font-size: 132px;
  color: var(--text);
}

.current .number {
  color: var(--accent);
}
</style>
