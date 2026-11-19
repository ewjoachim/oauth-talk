<script setup lang="ts">
import { onSlideEnter, useSlideContext } from "@slidev/client";
import { onMounted, ref, watch } from "vue";
import { authCodeSceneBeats, type SceneCtx } from "../scene/authCode";
import { World } from "../scene/world";
import { useScene } from "../scene/useScene";

const container = ref<HTMLDivElement>();
const { $clicks } = useSlideContext();

const show = useScene<SceneCtx>(authCodeSceneBeats, () => ({ world: new World(container.value!), cards: {} }));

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
