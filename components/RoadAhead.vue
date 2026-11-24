<script setup lang="ts">
import { useIsSlideActive } from "@slidev/client";
import { ref, watch } from "vue";
import { TIMELINE } from "../data/timeline";

const props = defineProps<{ arriving: string; lit?: string[] }>();

const position = (name: string) => TIMELINE.findIndex((entry) => entry.name === name);
const index = position(props.arriving);
const lit = (props.lit ?? []).map(position);

const ORIGINS = 3;
const ARRIVED_AFTER_MS = 1400;

function unbroken(withArriving: boolean) {
  let n = 0;
  while (n < ORIGINS || lit.includes(n) || (withArriving && n === index)) n++;
  return n;
}

const active = useIsSlideActive();
const play = ref(false);
const reached = ref(unbroken(false));
let arrival: ReturnType<typeof setTimeout> | undefined;

watch(
  active,
  (now) => {
    if (!now) return;
    clearTimeout(arrival);
    play.value = false;
    reached.value = unbroken(false);
    requestAnimationFrame(() => requestAnimationFrame(() => (play.value = true)));
    arrival = setTimeout(() => (reached.value = unbroken(true)), ARRIVED_AFTER_MS);
  },
  { immediate: true },
);
</script>

<template>
  <SlideTitle kicker="2012 → today" title="The road ahead" />
  <div class="timeline-dock">
    <SpecTimeline :reached="reached" :lit="lit" future :arriving="index" :play="play" />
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
