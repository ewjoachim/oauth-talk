<script setup lang="ts">
import { useIsSlideActive } from "@slidev/client";
import { TIMELINE } from "../data/timeline";

const props = defineProps<{ arriving: string }>();

const active = useIsSlideActive();
const index = TIMELINE.findIndex((entry) => entry.name === props.arriving);
</script>

<template>
  <SlideTitle kicker="2012 → today" title="The road ahead" />
  <div class="timeline-dock">
    <SpecTimeline :reached="3" future :arriving="index" :play="active" />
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
