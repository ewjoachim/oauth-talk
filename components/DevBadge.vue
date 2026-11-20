<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import DEVS from "./botify-devs.json";

const order = [...DEVS].sort(() => Math.random() - 0.5);
const index = ref(0);
const avatar = (path: string) => `${import.meta.env.BASE_URL}${path}`;

let timer: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
  for (const dev of order) new Image().src = avatar(dev.avatar);
  timer = setInterval(() => (index.value = (index.value + 1) % order.length), 700);
});

onUnmounted(() => clearInterval(timer));
</script>

<template>
  <span class="dev-badge">
    <span class="name">{{ order[index].name.split(" ")[0] }}</span>
    <img :src="avatar(order[index].avatar)" alt="" />
  </span>
</template>

<style scoped>
.dev-badge {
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
</style>
