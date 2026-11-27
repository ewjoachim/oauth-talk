<script setup lang="ts">
import { useIsSlideActive } from "@slidev/client";
import { ref, watch } from "vue";
import { TIMELINE } from "../data/timeline";

const props = defineProps<{ arriving: string; lit?: string[] }>();

const position = (name: string) => TIMELINE.findIndex((entry) => entry.name === name);
const index = position(props.arriving);
const before = ["OAuth 1.0", "OAuth 1.0a", "OAuth 2.0", ...(props.lit ?? [])].map(position);

const ARRIVED_AFTER_MS = 1400;

const active = useIsSlideActive();
const play = ref(false);
const shown = ref(before);
let arrival: ReturnType<typeof setTimeout> | undefined;

watch(
  active,
  (now) => {
    if (!now) return;
    clearTimeout(arrival);
    play.value = false;
    shown.value = before;
    requestAnimationFrame(() => requestAnimationFrame(() => (play.value = true)));
    arrival = setTimeout(() => (shown.value = [...before, index]), ARRIVED_AFTER_MS);
  },
  { immediate: true },
);
</script>

<template>
  <SlideTitle kicker="2012 → today" title="The road ahead" />
  <div class="timeline-dock">
    <SpecTimeline :lit="shown" future :arriving="index" :play="play" />
  </div>
</template>

<style scoped>
.timeline-dock {
  position: absolute;
  left: 120px;
  right: 120px;
  bottom: 70px;
  translate: 0 -260px;
  scale: 1.12;
  transform-origin: center bottom;
}
</style>
