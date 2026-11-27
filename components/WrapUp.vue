<script setup lang="ts">
import { useIsSlideActive } from "@slidev/client";
import { CONCEPTS } from "../data/concepts";
import { TIMELINE } from "../data/timeline";

const active = useIsSlideActive();

const ITEMS = [...CONCEPTS, { key: "pkce", label: "PKCE" }, { key: "jwt", label: "JWT" }, { key: "oidc", label: "OpenID Connect" }, { key: "cimd", label: "CIMD" }];
</script>

<template>
  <SlideTitle kicker="Thank you!" title="Happy to take questions… later!" />
  <ol class="checklist">
    <li v-for="(item, i) in ITEMS" :key="item.key" :style="{ '--i': i }">
      <span class="mark" aria-hidden="true">✓</span>
      <span v-if="item.roles" class="shapes"><RoleChip v-for="role in item.roles" :key="role" :role="role" /></span>
      <PkcePill v-if="item.key === 'pkce'" />
      <TermPill v-else-if="item.key === 'cimd'" color="var(--role-client)">CIMD</TermPill>
      <template v-else>{{ item.label }}</template>
    </li>
  </ol>
  <div class="timeline-dock">
    <SpecTimeline :lit="TIMELINE.map((_, i) => i)" :reveal="active" />
  </div>
</template>

<style scoped>
.checklist {
  position: absolute;
  top: 330px;
  left: 120px;
  right: 120px;
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 30px 40px;
  font-family: var(--font-mono);
  font-size: 32px;
}

li {
  display: flex;
  align-items: center;
  gap: 18px;
  white-space: nowrap;
}

.shapes {
  display: flex;
}

.shapes :deep(.role-chip) {
  padding: 0;
  background: none;
}

.mark {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 11px;
  border: 3px solid #7fc79a;
  color: #8fe3a8;
  font-size: 26px;
  line-height: 1;
  animation: tick 0.4s ease backwards;
  animation-delay: calc(0.3s + var(--i) * 0.12s);
}

.timeline-dock {
  position: absolute;
  left: 120px;
  right: 120px;
  bottom: 160px;
}

@keyframes tick {
  from {
    opacity: 0;
    scale: 0.4;
  }
}
</style>
