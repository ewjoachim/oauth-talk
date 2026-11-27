<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { API_URL, AS_URL } from "../data/openWorld";

const { $clicks } = useSlideContext();
</script>

<template>
  <div class="open-world">
    <svg class="arrows" viewBox="0 0 1680 760" aria-hidden="true">
      <defs>
        <marker id="world-head" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="22" markerHeight="22" markerUnits="userSpaceOnUse" orient="auto">
          <path d="M0 0 L12 6 L0 12 Z" fill="var(--muted)" />
        </marker>
      </defs>
      <line class="fade" :class="{ on: $clicks === 0 }" x1="500" y1="380" x2="1178" y2="380" marker-end="url(#world-head)" />
      <line class="fade" :class="{ on: $clicks >= 2 }" x1="800" y1="136" x2="1178" y2="300" marker-end="url(#world-head)" />
      <line class="fade" :class="{ on: $clicks === 2 }" x1="998" y1="-40" x2="846" y2="0" marker-end="url(#world-head)" />
      <line class="fade dashed" :class="{ on: $clicks >= 3 }" x1="800" y1="525" x2="1178" y2="460" marker-end="url(#world-head)" />
    </svg>

    <div class="party visitstats fade" :class="{ on: $clicks === 0 }">
      <span class="name">VisitStats</span>
      <div class="chips">
        <RoleChip role="as">authorization server</RoleChip>
        <RoleChip role="api">API</RoleChip>
      </div>
    </div>

    <div class="dashboard fade" :class="{ on: $clicks >= 2 }">
      <div class="head">
        <RoleChip role="client" class="who">Acme dashboard</RoleChip>
        <span class="kind confidential">confidential</span>
      </div>
      <pre><span class="key">authorize_url</span>  {{ AS_URL }}/authorize
<span class="key">token_url</span>      {{ AS_URL }}/token
<span class="key">client_id</span>      acme-dashboard
<span class="key">client_secret</span>  <span class="secret">••••••••</span></pre>
      <div class="sticker">by hand · in advance</div>
    </div>

    <BrowserWindow url="developers.botify.example/apps/new" class="portal fade" :class="{ on: $clicks === 2 }">
      <div class="brand">Botify <span>for developers</span></div>
      <div class="form">
        <div class="field">Acme dashboard</div>
        <div class="button register">Register</div>
      </div>
    </BrowserWindow>

    <div class="tool fade" :class="{ on: $clicks >= 3 }">
      <div class="head">
        <RoleChip role="client" class="who">Any tool</RoleChip>
        <span class="kind public">public</span>
      </div>
      <div class="window">
        <span class="label">API URL</span>
        <div class="field">{{ API_URL }}</div>
        <div class="button">Connect</div>
      </div>
      <div class="bubble tool-q fade" :class="{ on: $clicks >= 4 }">
        <span class="mark">?</span>where do I get a token
      </div>
    </div>

    <div class="party botify" :class="{ moved: $clicks >= 1 }">
      <span class="name">Botify</span>
      <div class="chips">
        <span class="swap" :class="{ on: $clicks === 0 }"><RoleChip role="client">client</RoleChip></span>
        <span class="swap late" :class="{ on: $clicks >= 1 }">
          <RoleChip role="as">authorization server</RoleChip>
          <RoleChip role="api">API</RoleChip>
        </span>
      </div>
      <div class="bubble botify-q fade" :class="{ on: $clicks >= 4 }">
        <span class="mark">?</span>who is this tool
      </div>
    </div>
  </div>
</template>

<style scoped>
.open-world {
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

.arrows .dashed {
  stroke-dasharray: 12 10;
}

.dashboard,
.tool {
  position: absolute;
  left: 0;
  width: 800px;
  box-sizing: border-box;
  padding: 26px 32px 30px;
  border: 2px solid var(--border);
  border-radius: 20px;
  background: var(--surface);
  display: grid;
  gap: 20px;
  justify-items: start;
}

.dashboard {
  top: 0;
}

.tool {
  top: 430px;
}

.head {
  display: flex;
  align-items: center;
  gap: 20px;
}

.who {
  font-size: 30px;
  font-weight: 600;
}

.kind {
  padding: 4px 14px;
  border-radius: 999px;
  font-size: 22px;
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

pre {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 22px;
  line-height: 1.6;
  color: var(--text);
}

.key {
  color: var(--muted);
}

.secret {
  color: var(--back);
}

.sticker {
  position: absolute;
  top: -30px;
  right: -36px;
  padding: 12px 24px;
  border-radius: 12px;
  background: #ffd166;
  color: #1b1530;
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 700;
  rotate: 4deg;
  box-shadow: 0 14px 28px -10px rgba(0, 0, 0, 0.6);
}

.portal {
  position: absolute;
  left: 1000px;
  top: -160px;
  width: 580px;
}

.portal :deep(.page) {
  padding: 16px 24px 20px;
}

.brand {
  margin-bottom: 12px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 24px;
  color: var(--role-as);
}

.brand span {
  font-weight: 500;
  color: var(--muted);
}

.form {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 16px;
}

.button.register {
  background: var(--role-as);
  color: #1b1530;
}

.window {
  width: 100%;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 20px;
}

.label {
  font-size: 22px;
  font-weight: 600;
  color: var(--accent-pale);
}

.field {
  padding: 12px 18px;
  border: 2px solid var(--border);
  border-radius: 12px;
  background: var(--bg);
  font-family: var(--font-mono);
  font-size: 22px;
}

.button {
  padding: 12px 24px;
  border-radius: 12px;
  background: var(--accent);
  font-size: 22px;
  font-weight: 700;
}

.party {
  position: absolute;
  left: 0;
  top: 180px;
  width: 500px;
  height: 400px;
  box-sizing: border-box;
  padding: 36px 44px;
  border: 2px solid var(--border);
  border-radius: 24px;
  background: var(--surface);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.visitstats {
  left: 1180px;
}

.botify {
  border-color: var(--accent);
  transition: translate 0.9s cubic-bezier(0.65, 0, 0.35, 1) 0.4s;
}

.botify.moved {
  translate: 1180px 0;
}

.name {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 52px;
}

.chips {
  display: grid;
  justify-items: start;
  gap: 16px;
  font-size: 28px;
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

.bubble {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 10px 26px 10px 10px;
  border-radius: 999px;
  color: #1b1530;
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 700;
  white-space: nowrap;
  box-shadow: 0 14px 28px -10px rgba(0, 0, 0, 0.6);
}

.mark {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #1b1530;
  font-size: 32px;
}

.tool-q {
  top: -40px;
  right: -40px;
  background: var(--role-client);
}

.botify-q {
  top: -40px;
  right: -40px;
  background: var(--role-as);
}

.tool-q .mark {
  color: var(--role-client);
}

.botify-q .mark {
  color: var(--role-as);
}

.fade {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.fade.on {
  opacity: 1;
}
</style>
