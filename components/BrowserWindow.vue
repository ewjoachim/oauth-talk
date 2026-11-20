<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ url: string; highlight?: string }>();

const parts = computed(() => {
  const end = props.url.search(/[/?]/);
  const host = end < 0 ? props.url : props.url.slice(0, end);
  const rest = props.url.slice(host.length);
  const at = props.highlight ? rest.indexOf(props.highlight) : -1;
  if (at < 0) return { host, before: rest, match: "", after: "" };
  return { host, before: rest.slice(0, at), match: props.highlight!, after: rest.slice(at + props.highlight!.length) };
});
</script>

<template>
  <div class="browser-window">
    <div class="bar">
      <span class="light red" />
      <span class="light yellow" />
      <span class="light green" />
      <div class="url"><span class="host">{{ parts.host }}</span>{{ parts.before }}<span class="match">{{ parts.match }}</span>{{ parts.after }}</div>
    </div>
    <div class="page">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.browser-window {
  background: #15111f;
  border: 2px solid var(--border);
  border-radius: 22px;
  overflow: hidden;
  box-shadow: 0 40px 80px -30px rgba(0, 0, 0, 0.7);
}

.bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 20px;
  border-bottom: 2px solid var(--border);
}

.light {
  width: 14px;
  height: 14px;
  border-radius: 50%;
}

.red {
  background: #ff5f57;
}

.yellow {
  background: #febc2e;
}

.green {
  background: #28c840;
}

.url {
  margin-left: 14px;
  flex: 1;
  padding: 8px 18px;
  border-radius: 999px;
  background: var(--bg);
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: 20px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.host {
  color: var(--text);
}

.match {
  color: var(--role-as);
}

.page {
  padding: 44px 52px 48px;
}
</style>
