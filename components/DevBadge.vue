<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";

const DEVS = ["Alice", "Carol", "Dave", "Erin", "Frank", "Grace", "Heidi", "Judy", "Mallory", "Niaj", "Olivia", "Oscar", "Peggy", "Rupert", "Sybil", "Trent", "Victor", "Walter"];
const TINTS = ["#a973ff", "#ff8fab", "#7ee0ff", "#ffd166", "#8fe3a8", "#ffb86b", "#8fa0ff", "#2dd4bf"];

const props = defineProps<{ still?: boolean }>();

const order = [...DEVS].sort(() => Math.random() - 0.5);
const index = ref(0);
const tint = (name: string) => TINTS[DEVS.indexOf(name) % TINTS.length];

let timer: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
  if (props.still) return;
  timer = setInterval(() => (index.value = (index.value + 1) % order.length), 700);
});

onUnmounted(() => clearInterval(timer));
</script>

<template>
  <span class="dev-badge">
    <Transition name="swap" mode="out-in">
      <span :key="index" class="who">
        <span class="name">{{ order[index] }}</span>
        <span class="avatar" :style="{ '--tint': tint(order[index]) }" aria-hidden="true">{{ order[index][0] }}</span>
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

.avatar {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  box-sizing: border-box;
  border-radius: 50%;
  border: 2px solid var(--role-client);
  background: color-mix(in srgb, var(--tint) 25%, var(--surface));
  color: var(--tint);
  font-weight: 700;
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
