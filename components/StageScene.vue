<script setup lang="ts">
import { onSlideEnter, useSlideContext } from "@slidev/client";
import { onMounted, ref, watch } from "vue";
import { SCENES } from "../scene";
import { World } from "../scene/world";
import { useScene } from "../scene/useScene";

const props = defineProps<{ scene: string }>();

const container = ref<HTMLDivElement>();
const { $clicks } = useSlideContext();

const { beats, context } = SCENES[props.scene];
const show = useScene(beats, () => context(new World(container.value!)));

onMounted(() => show($clicks.value, false));
onSlideEnter(() => show($clicks.value, false));
watch($clicks, (now, before) => show(now, now === before + 1));
</script>

<template>
  <div ref="container" class="scene-container" />
</template>

<style scoped>
.scene-container {
  position: absolute;
  inset: 0;
}
</style>
