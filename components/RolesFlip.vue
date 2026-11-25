<script setup lang="ts">
import { useSlideContext } from "@slidev/client";

const { $clicks } = useSlideContext();

const CLIENTS = [
  { name: "Acme dashboard", kind: "confidential", how: "client secret, or a private key", y: 40 },
  { name: "Acme CLI", kind: "public", how: "PKCE · exact redirect URI", y: 290 },
  { name: "AI agent", kind: "public", how: "PKCE · exact redirect URI", y: 540 },
];
const BOX = { left: 1080, top: 160, width: 600, height: 440 };
const ARRIVALS = [290, 380, 470];
</script>

<template>
  <div class="flip">
    <svg class="arrows" viewBox="0 0 1680 760" aria-hidden="true">
      <defs>
        <marker id="flip-head" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="22" markerHeight="22" markerUnits="userSpaceOnUse" orient="auto">
          <path d="M0 0 L12 6 L0 12 Z" fill="var(--muted)" />
        </marker>
      </defs>
      <line class="fade" :class="{ on: $clicks === 0 }" x1="600" y1="380" x2="1078" y2="380" marker-end="url(#flip-head)" />
      <line
        v-for="(client, i) in CLIENTS"
        :key="client.name"
        class="fade"
        :class="{ on: $clicks >= 2 }"
        x1="580"
        :y1="client.y + 90"
        :x2="BOX.left - 2"
        :y2="ARRIVALS[i]"
        marker-end="url(#flip-head)"
      />
    </svg>

    <div class="party visitstats fade" :class="{ on: $clicks === 0 }" :style="{ left: `${BOX.left}px`, top: `${BOX.top}px` }">
      <span class="name">VisitStats</span>
      <div class="chips">
        <RoleChip role="as">authorization server</RoleChip>
        <RoleChip role="api">API</RoleChip>
      </div>
    </div>

    <div class="party botify" :class="{ moved: $clicks >= 1 }" :style="{ top: `${BOX.top}px` }">
      <span class="name">Botify</span>
      <div class="chips">
        <span class="swap" :class="{ on: $clicks === 0 }"><RoleChip role="client">client</RoleChip></span>
        <span class="swap late" :class="{ on: $clicks >= 1 }">
          <RoleChip role="as">authorization server</RoleChip>
          <RoleChip role="api">API</RoleChip>
        </span>
      </div>
    </div>

    <div v-for="client in CLIENTS" :key="client.name" class="client-card fade" :class="{ on: $clicks >= 2 }" :style="{ top: `${client.y}px` }">
      <RoleChip role="client" class="client-name">{{ client.name }}</RoleChip>
      <div class="how">
        <span class="kind" :class="client.kind">{{ client.kind }}</span>
        <span>{{ client.how }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.flip {
  position: absolute;
  inset: 260px 120px 60px;
}

.arrows {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.arrows line {
  stroke: var(--muted);
  stroke-width: 3;
}

.party {
  position: absolute;
  left: 0;
  width: 600px;
  height: 440px;
  box-sizing: border-box;
  padding: 40px 48px;
  border: 2px solid var(--border);
  border-radius: 24px;
  background: var(--surface);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.botify {
  border-color: var(--accent);
  transition: translate 0.9s cubic-bezier(0.65, 0, 0.35, 1) 0.4s;
}

.botify.moved {
  translate: 1080px 0;
}

.name {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 56px;
}

.chips {
  display: grid;
  justify-items: start;
  gap: 16px;
  font-size: 30px;
}

.swap {
  grid-area: 1 / 1;
  display: grid;
  justify-items: start;
  align-content: start;
  gap: 16px;
  opacity: 0;
  transition: opacity 0.4s ease;
}

.swap.on {
  opacity: 1;
}

.swap.late.on {
  transition-delay: 1.3s;
}

.client-card {
  position: absolute;
  left: 0;
  width: 580px;
  height: 180px;
  box-sizing: border-box;
  padding: 28px 32px;
  border: 2px solid var(--border);
  border-radius: 20px;
  background: var(--surface);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.client-name {
  align-self: flex-start;
  font-size: 32px;
  font-weight: 600;
}

.how {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 22px;
  color: var(--muted);
  white-space: nowrap;
}

.kind {
  padding: 4px 14px;
  border-radius: 999px;
  font-weight: 600;
}

.kind.confidential {
  background: rgba(153, 235, 71, 0.15);
  color: var(--back);
}

.kind.public {
  background: var(--surface-2);
  color: var(--accent-pale);
}

.fade {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.fade.on {
  opacity: 1;
}
</style>
