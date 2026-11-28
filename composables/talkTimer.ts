import { configs, sharedState } from "@slidev/client";
import { computed, onMounted, onUnmounted, ref } from "vue";

export function useTalkTimer() {
  const now = ref(Date.now());
  let tick: ReturnType<typeof setInterval> | undefined;
  onMounted(() => (tick = setInterval(() => (now.value = Date.now()), 1000)));
  onUnmounted(() => clearInterval(tick));

  const total = computed(() => {
    const match = /^(\d+)\s*min$/.exec(String(configs.duration ?? ""));
    return match ? Number(match[1]) * 60 : 0;
  });

  const elapsed = computed(() => {
    const timer = sharedState.timer;
    if (!timer || timer.status === "stopped" || !timer.startedAt || !total.value) return undefined;
    const end = timer.status === "paused" ? timer.pausedAt : now.value;
    return (end - timer.startedAt) / 1000;
  });

  const remaining = computed(() => (elapsed.value === undefined ? undefined : total.value - elapsed.value));

  return { total, elapsed, remaining };
}
