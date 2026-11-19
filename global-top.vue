<script setup lang="ts">
import { useNav } from "@slidev/client";
import { computed } from "vue";

const { slides, currentSlideNo, clicks, isPresenter, isPrintMode } = useNav();
const dev = import.meta.env.DEV;

const steps = computed(() => slides.value.map((route) => 1 + Number(route.meta?.slide?.frontmatter?.clicks ?? 0)));

const progress = computed(() => {
  const before = steps.value.slice(0, currentSlideNo.value - 1).reduce((a, b) => a + b, 0);
  const total = steps.value.reduce((a, b) => a + b, 0);
  return total > 1 ? (before + clicks.value) / (total - 1) : 0;
});
</script>

<template>
  <div v-if="!isPresenter" class="progress">
    <div class="progress-fill" :style="{ width: `${progress * 100}%` }" />
  </div>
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

.progress-fill {
  height: 100%;
  background: var(--accent);
  transition: width 0.4s ease;
}
</style>
