<script setup lang="ts">
import { onUnmounted, ref, watch } from "vue";
import { QUESTIONS } from "../data/questions";

const props = defineProps<{ on: boolean }>();

const SPEED = 60;
const track = ref<HTMLElement>();
const belt = ref<HTMLElement>();
const offset = ref(0);
let frame = 0;

function run() {
  const width = track.value?.clientWidth ?? 0;
  const copy = (belt.value?.scrollWidth ?? 0) / 2;
  offset.value = width / 4;
  let last = performance.now();
  const step = (time: number) => {
    offset.value -= ((time - last) / 1000) * SPEED;
    last = time;
    if (copy && offset.value < -copy) offset.value += copy;
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}

watch(
  () => props.on,
  (on) => {
    cancelAnimationFrame(frame);
    if (on && !matchMedia("(prefers-reduced-motion: reduce)").matches) requestAnimationFrame(run);
  },
  { immediate: true, flush: "post" },
);
onUnmounted(() => cancelAnimationFrame(frame));
</script>

<template>
  <div class="ticker" :class="{ on }" aria-label="Questions you could ask">
    <span class="label">you could ask</span>
    <div ref="track" class="track">
      <div ref="belt" class="belt" :style="{ translate: `${offset}px 0` }">
        <template v-for="copy in 2" :key="copy">
          <span v-for="question in QUESTIONS" :key="`${copy}-${question}`" class="question" :aria-hidden="copy === 2">{{ question }}</span>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ticker {
  position: absolute;
  top: 24px;
  left: 120px;
  right: 120px;
  display: flex;
  align-items: center;
  gap: 24px;
  font-family: var(--font-mono);
  font-size: 22px;
  color: var(--muted);
  opacity: 0;
  transition: opacity 0.6s ease;
}

.ticker.on {
  opacity: 1;
}

.label {
  flex: none;
  padding: 2px 12px;
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--accent-pale);
}

.track {
  flex: 1;
  overflow: hidden;
  mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
}

.belt {
  display: flex;
  width: max-content;
}

.question {
  white-space: nowrap;
}

.question::after {
  content: "·";
  margin: 0 28px;
  color: var(--border);
}

@media (prefers-reduced-motion: reduce) {
  .belt {
    width: auto;
    flex-wrap: wrap;
  }
}
</style>
