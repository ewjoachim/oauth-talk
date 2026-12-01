<script setup lang="ts">
import { useIsSlideActive, useSlideContext } from "@slidev/client";
import { computed, onUnmounted, ref, watch } from "vue";

const active = useIsSlideActive();
const { $clicks } = useSlideContext();

const startedAt = ref(0);
const now = ref(0);
const final = ref<number | null>(null);
let frame = 0;

function tick() {
  now.value = performance.now();
  frame = requestAnimationFrame(tick);
}

watch(
  active,
  (isActive) => {
    cancelAnimationFrame(frame);
    if (!isActive) return;
    if ($clicks.value < 1) final.value = null;
    startedAt.value = performance.now();
    tick();
  },
  { immediate: true },
);

watch($clicks, (clicks) => {
  if (clicks >= 1 && final.value === null) final.value = now.value - startedAt.value;
  if (clicks < 1) {
    final.value = null;
    startedAt.value = performance.now();
  }
});

onUnmounted(() => cancelAnimationFrame(frame));

const stopped = computed(() => final.value !== null);
const elapsed = computed(() => Math.max(0, final.value ?? now.value - startedAt.value));

function format(ms: number) {
  const centis = Math.floor(ms / 10) % 100;
  const seconds = Math.floor(ms / 1000) % 60;
  const minutes = Math.floor(ms / 60000);
  const tail = `.${String(centis).padStart(2, "0")}`;
  return minutes ? `${minutes}:${String(seconds).padStart(2, "0")}${tail}` : `${seconds}${tail}`;
}

const time = computed(() => format(elapsed.value));
</script>

<template>
  <div class="splitter" :class="{ stopped }">
    <header>
      <div class="game">Mentioning AI in a talk not about AI</div>
      <div class="category">Any%</div>
      <div class="attempts">1</div>
    </header>

    <ol class="splits">
      <li class="current">
        <span class="name">Say “AI”</span>
        <span class="delta" />
        <span class="split">{{ stopped ? time : "—" }}</span>
      </li>
      <li>
        <span class="name">Get back on topic</span>
        <span class="delta" />
        <span class="split">—</span>
      </li>
    </ol>

    <div class="timer">{{ time }}</div>

    <dl class="stats">
      <dt>Previous segment</dt>
      <dd>—</dd>
      <dt>World record</dt>
      <dd>0.00 <span class="by">by every other talk</span></dd>
    </dl>
  </div>
</template>

<style scoped>
.splitter {
  --running: #3ddc84;
  --done: #4aa8ff;
  position: absolute;
  top: 50%;
  left: 50%;
  translate: -50% -50%;
  width: 980px;
  border: 2px solid var(--border);
  border-radius: 18px;
  overflow: hidden;
  background: #07060c;
  font-family: var(--font-body);
  box-shadow: 0 30px 80px -30px rgba(0, 0, 0, 0.8);
}

header {
  position: relative;
  padding: 26px 32px 22px;
  text-align: center;
  background: linear-gradient(#1c1830, #110e1d);
  border-bottom: 2px solid var(--border);
}

.game {
  font-family: var(--font-display);
  font-size: 40px;
  font-weight: 700;
  color: var(--text);
}

.category {
  margin-top: 6px;
  font-size: 30px;
  color: var(--muted);
}

.attempts {
  position: absolute;
  right: 26px;
  bottom: 18px;
  font-family: var(--font-mono);
  font-size: 24px;
  color: var(--muted);
}

.splits {
  margin: 0;
  padding: 0;
  list-style: none;
}

.splits li {
  display: grid;
  grid-template-columns: 1fr 160px 200px;
  align-items: center;
  margin: 0;
  padding: 18px 32px;
  font-size: 34px;
  color: var(--muted);
  border-bottom: 1px solid #1c1830;
}

.splits li.current {
  color: var(--text);
  background: linear-gradient(90deg, rgba(74, 168, 255, 0.22), rgba(74, 168, 255, 0.06));
}

.stopped .splits li.current {
  background: none;
}

.split,
.delta {
  text-align: right;
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.timer {
  padding: 10px 32px 0;
  text-align: right;
  font-family: var(--font-mono);
  font-size: 150px;
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  color: var(--running);
  text-shadow: 0 0 30px color-mix(in srgb, var(--running) 45%, transparent);
  transition:
    color 0.2s ease,
    text-shadow 0.2s ease;
}

.stopped .timer {
  color: var(--done);
  text-shadow: 0 0 30px color-mix(in srgb, var(--done) 45%, transparent);
}

.stats {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px 24px;
  margin: 0;
  padding: 14px 32px 24px;
  font-size: 26px;
  color: var(--muted);
}

.stats dd {
  margin: 0;
  text-align: right;
  font-family: var(--font-mono);
  color: var(--text);
}

.by {
  margin-left: 10px;
  font-family: var(--font-body);
  font-size: 20px;
  color: var(--muted);
}
</style>
