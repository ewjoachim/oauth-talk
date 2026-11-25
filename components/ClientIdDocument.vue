<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { AS_URL } from "../data/openWorld";

const { $clicks } = useSlideContext();

const DOMAIN = "notebook.example";
const RULES = [
  { who: "known partner", how: "pre-registration" },
  { who: "open ecosystem", how: "CIMD" },
  { who: "server without CIMD", how: "DCR" },
];
</script>

<template>
  <div class="cimd">
    <section class="left">
      <pre><span class="method">GET</span> {{ AS_URL }}/authorize
  ?<span class="link-doc">client_id=https://<b>{{ DOMAIN }}</b>/oauth/client.json</span>
  &amp;<span class="link-cb">redirect_uri=https://<b>{{ DOMAIN }}</b>/cb</span>
  &amp;code_challenge=…&amp;<span class="link-state">state=…</span></pre>

      <div class="fetch fade" :class="{ on: $clicks >= 1 }">
        <div class="who"><RoleChip role="as">Botify</RoleChip> <span class="method">GET</span> <span class="link-doc">https://<b>{{ DOMAIN }}</b>/oauth/client.json</span></div>
        <pre>{ "client_id": <span class="link-doc">"https://<b>{{ DOMAIN }}</b>/oauth/client.json"</span>,
  "client_name": "Notebook",
  "logo_uri": "https://<b>{{ DOMAIN }}</b>/logo.png",
  "redirect_uris": [ <span class="link-cb">"https://<b>{{ DOMAIN }}</b>/cb"</span> ] }</pre>
        <div class="cert">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
          <span>{{ DOMAIN }}</span>
        </div>
      </div>
    </section>

    <section class="right fade" :class="{ on: $clicks >= 2 }">
      <RegistrationGrid mode="urls" />
      <dl class="stats">
        <dt>Total clients</dt><dd>4</dd>
        <dt>Storage</dt><dd>not needed</dd>
      </dl>
    </section>

    <div class="rules fade" :class="{ on: $clicks >= 3 }">
      <div v-for="rule in RULES" :key="rule.how" class="rule">
        <span class="when">{{ rule.who }}</span>
        <span class="arrow">→</span>
        <span class="how">{{ rule.how }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cimd {
  position: absolute;
  inset: 250px 120px 50px;
  display: grid;
  grid-template-columns: 880px 1fr;
  grid-template-rows: auto 1fr;
  column-gap: 60px;
}

.left {
  display: grid;
  align-content: start;
  gap: 30px;
}

pre {
  margin: 0;
  padding: 14px 22px;
  border-radius: 14px;
  background: var(--surface-2);
  border: 2px solid var(--border);
  font-family: var(--font-mono);
  font-size: 22px;
  line-height: 1.5;
  color: var(--text);
}

.method {
  font-weight: 700;
}

.fetch {
  display: grid;
  gap: 12px;
}

.who {
  display: flex;
  align-items: center;
  gap: 14px;
  font-family: var(--font-mono);
  font-size: 22px;
  white-space: nowrap;
}

.who :deep(.role-chip) {
  font-family: var(--font-body);
  font-size: 24px;
  font-weight: 600;
}

.link-doc,
.link-cb {
  border-radius: 4px;
}

.link-doc {
  color: #ffd166;
  background: rgba(255, 209, 102, 0.16);
  box-shadow: 0 0 0 4px rgba(255, 209, 102, 0.16);
}

.link-cb {
  color: #7ee0ff;
  background: rgba(126, 224, 255, 0.16);
  box-shadow: 0 0 0 4px rgba(126, 224, 255, 0.16);
}

.link-state {
  border-radius: 4px;
  color: #b8f2a0;
  background: rgba(184, 242, 160, 0.14);
  box-shadow: 0 0 0 4px rgba(184, 242, 160, 0.14);
}

pre b {
  font-weight: 700;
  color: var(--text);
}

.cert {
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 8px 20px 8px 14px;
  border: 2px solid var(--back);
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 24px;
  font-weight: 700;
  color: var(--back);
}

.cert svg {
  width: 26px;
  height: 26px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.4;
  stroke-linejoin: round;
}

.right {
  display: grid;
  align-content: start;
  justify-items: start;
  gap: 30px;
}

.stats {
  margin: 0;
  display: grid;
  grid-template-columns: auto auto;
  gap: 10px 24px;
  font-size: 26px;
}

.stats dt {
  color: var(--muted);
}

.stats dd {
  margin: 0;
  font-weight: 700;
  color: var(--back);
}

.rules {
  grid-column: 1 / -1;
  align-self: end;
  display: flex;
  gap: 60px;
}

.rule {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 28px;
  white-space: nowrap;
}

.when {
  color: var(--muted);
}

.arrow {
  color: var(--muted);
}

.how {
  font-weight: 700;
  color: var(--text);
}

.fade {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.fade.on {
  opacity: 1;
}
</style>
