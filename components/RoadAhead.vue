<script setup lang="ts">
import { useIsSlideActive } from "@slidev/client";
import { ref, watch } from "vue";
import { TIMELINE } from "../data/timeline";

const props = defineProps<{ arriving: string; lit?: string[] }>();

const active = useIsSlideActive();
const play = ref(false);

watch(
  active,
  (now) => {
    if (!now) return;
    play.value = false;
    requestAnimationFrame(() => requestAnimationFrame(() => (play.value = true)));
  },
  { immediate: true },
);

const position = (name: string) => TIMELINE.findIndex((entry) => entry.name === name);
const index = position(props.arriving);
const lit = (props.lit ?? []).map(position);
</script>

<template>
  <SlideTitle kicker="2012 → today" title="The road ahead" />
  <div class="timeline-dock">
    <SpecTimeline :reached="3" :lit="lit" future :arriving="index" :play="play" />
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
