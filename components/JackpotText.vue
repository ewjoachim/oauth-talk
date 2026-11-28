<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";

const props = defineProps<{ text: string }>();

const SPIN_MS = 700;
const STAGGER_MS = 220;
const FRAME_MS = 70;

const startedAt = ref(Date.now());
const now = ref(Date.now());
let frame: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
  startedAt.value = Date.now();
  frame = setInterval(() => {
    now.value = Date.now();
    if (!spinning.value) clearInterval(frame);
  }, FRAME_MS);
});
onUnmounted(() => clearInterval(frame));

const digitCount = computed(() => [...props.text].filter((c) => /\d/.test(c)).length);
const spinning = computed(() => now.value - startedAt.value < SPIN_MS + digitCount.value * STAGGER_MS);

const chars = computed(() => {
  let digit = 0;
  return [...props.text].map((char) => {
    if (!/\d/.test(char)) return { char, reel: false };
    const stopsAt = SPIN_MS + digit++ * STAGGER_MS;
    const shown = now.value - startedAt.value < stopsAt ? String(Math.floor(Math.random() * 10)) : char;
    return { char: shown, reel: true };
  });
});
</script>

<template>
  <span class="jackpot" :class="{ spinning }"><template v-for="(part, i) in chars" :key="i"><span v-if="part.reel" class="reel"><Transition name="roll"><span :key="part.char" class="digit">{{ part.char }}</span></Transition></span><template v-else>{{ part.char }}</template></template></span>
</template>

<style scoped>
.jackpot {
  --roll: 0.3s;
  font-variant-numeric: tabular-nums;
}

.jackpot.spinning {
  --roll: 0.06s;
}

.reel {
  position: relative;
  display: inline-block;
  overflow: hidden;
  vertical-align: bottom;
}

.digit {
  display: inline-block;
}

.roll-enter-active,
.roll-leave-active {
  transition: translate var(--roll) ease;
}

.roll-leave-active {
  position: absolute;
  left: 0;
}

.roll-enter-from {
  translate: 0 100%;
}

.roll-leave-to {
  translate: 0 -100%;
}

@media (prefers-reduced-motion: reduce) {
  .roll-enter-active,
  .roll-leave-active {
    transition: none;
  }
}
</style>
