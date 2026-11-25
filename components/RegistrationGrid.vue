<script setup lang="ts">
import { onUnmounted, ref, watch } from "vue";
import { APIS, INSTALLS, REGISTERED_IDS, TOOL_DOMAINS, TOOLS } from "../data/openWorld";

const props = withDefaults(defineProps<{ mode: "forms" | "ids" | "urls"; installs?: boolean; filled?: number[]; active?: number }>(), {
  filled: () => [],
  active: -1,
});

const counts = ref(INSTALLS.map((row) => [...row]));
let timer: ReturnType<typeof setInterval> | undefined;

watch(
  () => props.installs,
  (on) => {
    clearInterval(timer);
    counts.value = INSTALLS.map((row) => [...row]);
    if (!on) return;
    timer = setInterval(() => {
      counts.value = counts.value.map((row, r) =>
        row.map((count, c) => count + Math.round(Math.random() * INSTALLS[r][c] * 0.05)),
      );
    }, 700);
  },
  { immediate: true },
);
onUnmounted(() => clearInterval(timer));
</script>

<template>
  <div class="grid">
    <RoleChip
      v-for="(api, col) in APIS"
      :key="api"
      role="api"
      class="api"
      :style="{ gridRow: 1, gridColumn: col + 2 }"
    >{{ api }}</RoleChip>

    <template v-for="(tool, row) in TOOLS" :key="tool">
      <RoleChip role="client" class="tool" :style="{ gridRow: row + 2, gridColumn: 1 }">{{ tool }}</RoleChip>
      <div
        v-for="(api, col) in APIS"
        :key="api"
        class="cell"
        :class="{ blank: mode === 'urls', active: mode === 'forms' && row * APIS.length + col === active }"
        :style="{ gridRow: row + 2, gridColumn: col + 2 }"
      >
        <svg class="layer form" :class="{ on: mode === 'forms' && !filled.includes(row * APIS.length + col) }" viewBox="0 0 30 36" aria-hidden="true">
          <rect x="1.5" y="1.5" width="27" height="33" rx="3" />
          <line x1="7" y1="11" x2="23" y2="11" />
          <line x1="7" y1="18" x2="23" y2="18" />
          <line x1="7" y1="25" x2="16" y2="25" />
        </svg>
        <span class="layer id" :class="{ on: mode === 'ids' || (mode === 'forms' && filled.includes(row * APIS.length + col)) }">{{ REGISTERED_IDS[row][col] }}</span>
        <span class="installs" :class="{ on: installs }">+<RollingNumber :value="counts[row][col]" /></span>
      </div>
      <div class="url" :class="{ on: mode === 'urls' }" :style="{ gridRow: row + 2 }">
        {{ TOOL_DOMAINS[tool] }}/oauth/client.json
      </div>
    </template>
  </div>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: 200px repeat(3, 170px);
  grid-auto-rows: 64px;
  gap: 10px;
  align-items: center;
}

.api,
.tool {
  font-size: 22px;
  font-weight: 600;
}

.api {
  justify-self: center;
}

.tool {
  justify-self: start;
}

.cell {
  position: relative;
  height: 100%;
  display: grid;
  place-items: center;
  border: 2px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  transition:
    opacity 0.5s ease,
    border-color 0.5s ease;
}

.cell.active {
  border-color: var(--role-as);
}

.cell.blank {
  opacity: 0;
}

.layer {
  grid-area: 1 / 1;
  opacity: 0;
  transition: opacity 0.5s ease;
}

.layer.on {
  opacity: 1;
}

.form {
  width: 26px;
  height: 32px;
  fill: none;
  stroke: var(--muted);
  stroke-width: 2.5;
  stroke-linecap: round;
}

.id {
  font-family: var(--font-mono);
  font-size: 20px;
  color: var(--accent-pale);
}

.installs {
  position: absolute;
  top: -14px;
  right: -10px;
  padding: 2px 10px;
  border-radius: 999px;
  background: var(--danger);
  color: #1b1530;
  font-family: var(--font-mono);
  font-size: 17px;
  font-weight: 700;
  line-height: 1.3em;
  opacity: 0;
  transition: opacity 0.5s ease;
}

.installs.on {
  opacity: 1;
}

.url {
  grid-column: 2 / -1;
  height: 100%;
  display: grid;
  place-items: center;
  border: 2px solid var(--back);
  border-radius: 12px;
  background: rgba(153, 235, 71, 0.08);
  font-family: var(--font-mono);
  font-size: 20px;
  color: var(--back);
  opacity: 0;
  transition: opacity 0.5s ease;
}

.url.on {
  opacity: 1;
}
</style>
