<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import DEVS from "./botify-devs.json";

const props = defineProps<{ still?: boolean }>();

const order = [...DEVS].sort(() => Math.random() - 0.5);
const index = ref(0);
const avatar = (path: string) => `${import.meta.env.BASE_URL}${path}`;

let timer: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
  if (props.still) return;
  for (const dev of order) new Image().src = avatar(dev.avatar);
  timer = setInterval(() => (index.value = (index.value + 1) % order.length), 700);
});

onUnmounted(() => clearInterval(timer));
</script>

<template>
  <span class="dev-badge">
    <Transition name="swap" mode="out-in">
      <span :key="index" class="who">
        <span class="name">{{ order[index].name.split(" ")[0] }}</span>
        <img :src="avatar(order[index].avatar)" alt="" />
      </span>
    </Transition>
  </span>
</template>

<style scoped>
.dev-badge,
.who {
  display: flex;
  align-items: center;
  gap: 12px;
  font-family: var(--font-body);
  font-size: 22px;
  font-weight: 400;
  color: var(--text);
}

img {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 2px solid var(--role-client);
  object-fit: cover;
}

.name {
  white-space: nowrap;
}

.swap-enter-active,
.swap-leave-active {
  transition:
    opacity 0.12s ease,
    translate 0.12s ease;
}

.swap-enter-from {
  opacity: 0;
  translate: 0 10px;
}

.swap-leave-to {
  opacity: 0;
  translate: 0 -10px;
}

@media (prefers-reduced-motion: reduce) {
  .swap-enter-from,
  .swap-leave-to {
    translate: none;
  }
}
</style>
