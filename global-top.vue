<script setup lang="ts">
import { configs, sharedState, useNav } from "@slidev/client";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";

const { slides, currentSlideNo, clicks, isPresenter, isPrintMode } = useNav();
const dev = import.meta.env.DEV;

const steps = computed(() => slides.value.map((route) => 1 + Number(route.meta?.slide?.frontmatter?.clicks ?? 0)));

const progress = computed(() => {
  const before = steps.value.slice(0, currentSlideNo.value - 1).reduce((a, b) => a + b, 0);
  const total = steps.value.reduce((a, b) => a + b, 0);
  return total > 1 ? (before + clicks.value) / (total - 1) : 0;
});

function seconds(value: unknown) {
  const match = /^(\d+)\s*min$/.exec(String(value ?? ""));
  return match ? Number(match[1]) * 60 : 0;
}

watch(currentSlideNo, (slide, previous) => {
  if (previous === 1 && slide !== 1) sharedState.timer = { status: "running", slides: {}, startedAt: Date.now(), pausedAt: 0 };
});

const now = ref(Date.now());
let tick: ReturnType<typeof setInterval> | undefined;

function shiftTimer(event: KeyboardEvent) {
  if (event.code !== "KeyT" || event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.target instanceof HTMLElement && event.target.closest("input, textarea, [contenteditable]")) return;
  const timer = sharedState.timer;
  const at = Date.now();
  const paused = timer.status === "running" ? undefined : timer.status === "paused" ? timer.pausedAt : at;
  const elapsed = (paused ?? at) - (timer.status === "stopped" ? at : timer.startedAt);
  const shifted = Math.max(0, elapsed + (event.shiftKey ? -60_000 : 60_000));
  sharedState.timer = {
    ...timer,
    status: paused === undefined ? "running" : "paused",
    startedAt: (paused ?? at) - shifted,
    pausedAt: paused ?? 0,
  };
}

onMounted(() => {
  tick = setInterval(() => (now.value = Date.now()), 1000);
  window.addEventListener("keydown", shiftTimer);
});
onUnmounted(() => {
  clearInterval(tick);
  window.removeEventListener("keydown", shiftTimer);
});

const expected = computed(() => {
  const timer = sharedState.timer;
  const total = seconds(configs.duration);
  if (!timer || timer.status === "stopped" || !timer.startedAt || !total) return undefined;
  const end = timer.status === "paused" ? timer.pausedAt : now.value;
  return Math.min(1, (end - timer.startedAt) / 1000 / total);
});

const shared = computed(() => (expected.value === undefined ? progress.value : Math.min(progress.value, expected.value)));
const gap = computed(() => (expected.value === undefined ? 0 : Math.abs(progress.value - expected.value)));
const ahead = computed(() => expected.value !== undefined && progress.value >= expected.value);
</script>

<template>
  <div class="progress">
    <div class="progress-fill" :style="{ width: `${shared * 100}%` }" />
    <div class="progress-gap" :class="{ ahead }" :style="{ left: `${shared * 100}%`, width: `${gap * 100}%` }" />
  </div>
  <div class="slide-number">{{ currentSlideNo }}<span v-if="clicks">·{{ clicks }}</span></div>
  <CommentLayer v-if="dev && !isPresenter && !isPrintMode" />
</template>

<style scoped>
.progress {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 8px;
  background: var(--surface);
}

.slide-number {
  position: absolute;
  right: 28px;
  bottom: 22px;
  font-family: var(--font-mono);
  font-size: 20px;
  color: var(--muted);
  opacity: 0.7;
}

.slide-number span {
  opacity: 0.6;
}

.progress-gap {
  position: absolute;
  top: 0;
  bottom: 0;
  background: var(--danger);
  transition:
    left 0.4s ease,
    width 0.4s ease;
}

.progress-gap.ahead {
  background: var(--back);
}

.progress-fill {
  height: 100%;
  background: var(--accent);
  transition: width 0.4s ease;
}
</style>
