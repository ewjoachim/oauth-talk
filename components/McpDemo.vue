<script setup lang="ts">
import { computed } from "vue";
import { BROWSER, CHAT, CONFIG, DECODED, EXCHANGES, LOCAL, ROLE, SHORT, STEPS, SUMMARY } from "../data/mcpFlow";
import { MCP } from "../data/mcpDemo";

const props = defineProps<{ step: number }>();

const current = computed(() => STEPS[props.step]);
const rows = computed(() => EXCHANGES.filter((e) => e.at <= props.step));
const selected = computed(() => EXCHANGES.find((e) => e.id === current.value.exchange));
const browser = computed(() => BROWSER[props.step]);
const chat = computed(() => CHAT.filter((line) => line.at <= props.step).slice(-5));

const done = (e: (typeof EXCHANGES)[number]) => (e.doneAt ?? e.at) <= props.step;

function statusClass(e: (typeof EXCHANGES)[number]) {
  if (!done(e)) return "pending";
  return `s${e.status.charAt(0)}`;
}

const path = (url: string) => (/^https?:/.test(url) ? url.replace(/^https?:\/\/[^/]+/, "") || "/" : url);

function parts(line: string) {
  return line
    .split(/(\*\*.+?\*\*)/)
    .filter(Boolean)
    .map((text) => (text.startsWith("**") ? { text: text.slice(2, -2), hi: true } : { text, hi: false }));
}

const show = (value: unknown) => JSON.stringify(value);
const NOTE: Record<string, string> = {
  iss: "Botify auth server",
  sub: "Bob",
  aud: "this MCP server only",
  client_id: "the agent (a URL)",
  exp: "an hour later",
};
</script>

<template>
  <div class="mcp-demo">
    <div class="left">
      <section class="screen">
        <header>{{ browser ? "Bob's browser" : "Bob's agent" }}</header>
        <Transition name="swap" mode="out-in">
        <div v-if="browser" :key="browser.page" class="window">
          <div class="bar"><i /><i /><i /><span>{{ browser.url }}</span></div>
          <div v-if="browser.page === 'loading'" class="page center"><span class="spinner" /></div>
          <div v-else-if="browser.page === 'login'" class="page login">
            <div class="brand">botify</div>
            <div class="field">bob@botify.com</div>
            <div class="field">••••••••••</div>
            <div class="button">Sign in</div>
          </div>
          <div v-else-if="browser.page === 'consent'" class="page consent">
            <AgentLogo class="logo" />
            <div>
              <div class="title"><b>Agent</b> wants to access your Botify account</div>
              <div class="domain">✓ agent.example</div>
              <div class="scope">read_write · read and change your projects</div>
            </div>
            <div class="buttons"><span>Cancel</span><span class="allow">Allow</span></div>
          </div>
          <div v-else class="page center connected">✓ Connected to Botify. You can close this tab.</div>
        </div>
        <div v-else key="agent" class="window agent">
          <div class="bar"><i /><i /><i /><span class="app"><AgentLogo class="logo small" />Agent</span></div>
          <div class="chat">
            <div v-for="line in chat" :key="line.text" class="msg" :class="[line.who, { fresh: line.at === step }]">{{ line.text }}</div>
          </div>
        </div>
        </Transition>
      </section>

      <section class="detail">
        <Transition name="swap" mode="out-in">
        <div :key="step">
        <template v-if="current.view === 'config'">
          <header>Agent configuration</header>
          <pre><span v-for="(line, i) in CONFIG" :key="i" class="line"><span v-for="(p, j) in parts(line)" :key="j" :class="{ hi: p.hi }">{{ p.text }}</span></span></pre>
          <p class="aside">One URL. No client_id, no endpoints, no secret.</p>
        </template>

        <template v-else-if="current.view === 'local'">
          <header><RoleChip role="client" />Agent, locally · nothing sent yet</header>
          <pre><span v-for="(line, i) in LOCAL" :key="i" class="line"><span v-for="(p, j) in parts(line)" :key="j" :class="{ hi: p.hi }">{{ p.text }}</span></span></pre>
        </template>

        <template v-else-if="current.view === 'summary'">
          <header>Nothing here is MCP-specific</header>
          <div class="summary">
            <template v-for="[spec, what] in SUMMARY" :key="spec">
              <span class="spec">{{ spec }}</span><span>{{ what }}</span>
            </template>
          </div>
        </template>

        <template v-else-if="current.view === 'decoded'">
          <header><RoleChip role="client" />access_token, decoded</header>
          <pre class="token"><span class="jwt-header">{{ MCP.segments.header.slice(0, 18) }}…</span>.<span class="jwt-payload">{{ MCP.segments.payload.slice(0, 18) }}…</span>.<span class="jwt-signature">{{ MCP.segments.signature.slice(0, 18) }}…</span></pre>
          <pre class="jwt-header">{{ show(DECODED.header).replaceAll(",", ", ") }}</pre>
          <pre class="claims"><span v-for="[key, value] in Object.entries(DECODED.payload)" :key="key" class="line" :class="{ hi: key === 'aud' }"><span class="key">"{{ key }}"</span>: {{ show(value) }}<span v-if="NOTE[key]" class="note">  ← {{ NOTE[key] }}</span></span></pre>
          <p class="aside">Signed with Botify's private key: anyone can check it with the JWKS.</p>
        </template>

        <template v-else-if="selected">
          <header>
            <RoleChip :role="ROLE[selected.from]" />{{ SHORT[selected.from] }}
            <span class="arrow">→</span>
            <RoleChip :role="ROLE[selected.to]" />{{ SHORT[selected.to] }}
            <span v-if="selected.tag" class="tag">{{ selected.tag }}</span>
          </header>
          <div class="label">Request</div>
          <pre><span v-for="(line, i) in selected.request" :key="i" class="line"><span v-for="(p, j) in parts(line)" :key="j" :class="{ hi: p.hi }">{{ p.text }}</span></span></pre>
          <template v-if="done(selected)">
            <div class="label">Response</div>
            <pre><span v-for="(line, i) in selected.response" :key="i" class="line"><span v-for="(p, j) in parts(line)" :key="j" :class="{ hi: p.hi }">{{ p.text }}</span></span></pre>
          </template>
          <div v-else class="label waiting">Response · waiting…</div>
          <ul v-if="selected.checks && done(selected)" class="checks">
            <li v-for="check in selected.checks" :key="check"><span class="ok">✓</span>{{ check }}</li>
          </ul>
        </template>
        </div>
        </Transition>
      </section>
    </div>

    <section class="log">
      <header>Network</header>
      <div v-if="!rows.length" class="empty">No requests yet</div>
      <div v-else class="row head"><span>From</span><span>To</span><span>Method</span><span>Status</span><span>Path</span></div>
      <div v-for="e in rows" :key="e.id" class="row" :class="{ selected: e.id === selected?.id, local: e.method === '—', fresh: e.at === step }">
        <span class="actor"><RoleChip :role="ROLE[e.from]" />{{ SHORT[e.from] }}</span>
        <span v-if="e.to === e.from" class="actor muted">—</span>
        <span v-else class="actor"><RoleChip :role="ROLE[e.to]" />{{ SHORT[e.to] }}</span>
        <span class="method">{{ e.method }}</span>
        <span class="status" :class="[statusClass(e), { fresh: e.doneAt === step }]">{{ done(e) ? e.status : "⋯" }}</span>
        <span class="url">{{ path(e.url) }}</span>
      </div>
    </section>
  </div>
</template>

<style scoped>
.mcp-demo {
  position: absolute;
  inset: 60px 60px 60px;
  display: grid;
  grid-template-columns: 960px 1fr;
  gap: 24px;
}

.left {
  display: grid;
  grid-template-rows: 300px 1fr;
  gap: 20px;
  min-height: 0;
}

section {
  border: 2px solid var(--border);
  border-radius: 14px;
  background: color-mix(in srgb, var(--surface) 70%, transparent);
  padding: 12px 20px 16px;
  min-height: 0;
  overflow: hidden;
}

section > header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  font-family: var(--font-mono);
  font-size: 18px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--accent-soft);
}

.detail header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  text-transform: none;
  letter-spacing: 0;
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 24px;
  color: var(--text);
}

.detail header :deep(.role-chip),
.row :deep(.role-chip) {
  padding: 0;
  background: none;
}

.arrow {
  color: var(--muted);
  margin: 0 4px;
}

.screen {
  display: flex;
  flex-direction: column;
}

.window {
  flex: 1;
  display: flex;
  flex-direction: column;
  border: 2px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
  background: var(--bg);
}

.bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  background: var(--surface-2);
}

.bar i {
  flex: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.bar i:nth-child(1) { background: #ff5f57; }
.bar i:nth-child(2) { background: #febc2e; }
.bar i:nth-child(3) { background: #28c840; }

.bar span {
  margin-left: 12px;
  font-family: var(--font-mono);
  font-size: 21px;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chat {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 6px;
  padding: 10px 18px;
}

.agent .chat {
  position: relative;
  background: #f6f4fb;
  color: #1d1530;
}

.bar .app {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 18px;
  color: var(--text);
}

.logo.small {
  width: 26px;
  height: 26px;
}

.msg.bob {
  align-self: flex-end;
  padding: 4px 14px;
  border-radius: 12px;
  background: #e6dcfa;
  font-size: 21px;
}

.msg.agent {
  font-family: var(--font-mono);
  font-size: 19px;
  color: #4b3a78;
}

.page {
  flex: 1;
  background: #f6f4fb;
  color: #1d1530;
}

.center {
  display: grid;
  place-items: center;
}

.spinner {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 5px solid #ddd6ee;
  border-top-color: var(--accent);
  animation: turn 1s linear infinite;
}

.connected {
  font-size: 24px;
  font-weight: 600;
  color: #2f5c0b;
}

.login {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 10px;
}

.brand {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 30px;
}

.field,
.button {
  width: 320px;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 19px;
}

.field {
  border: 2px solid #cfc8e0;
  background: white;
}

.button {
  background: var(--accent);
  color: white;
  font-weight: 600;
  text-align: center;
}

.consent {
  display: grid;
  grid-template-columns: auto 1fr;
  align-content: center;
  gap: 8px 20px;
  padding: 12px 26px;
}

.logo {
  width: 64px;
  height: 64px;
}

.title {
  font-size: 23px;
}

.domain {
  display: inline-block;
  margin-top: 8px;
  padding: 2px 12px;
  border-radius: 999px;
  background: #dff5c8;
  color: #2f5c0b;
  font-family: var(--font-mono);
  font-size: 20px;
  font-weight: 700;
}

.scope {
  margin-top: 8px;
  font-size: 19px;
  color: #5b5470;
}

.buttons {
  grid-column: 1 / -1;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  font-size: 20px;
  font-weight: 600;
}

.buttons span {
  padding: 6px 22px;
  border-radius: 10px;
  border: 2px solid #cfc8e0;
}

.buttons .allow {
  border-color: var(--accent);
  background: var(--accent);
  color: white;
}

.empty {
  font-family: var(--font-mono);
  font-size: 20px;
  color: var(--muted);
  padding: 8px 0;
}

.row {
  display: grid;
  grid-template-columns: 148px 148px 58px 56px 1fr;
  gap: 10px;
  align-items: center;
  height: 30px;
  padding: 0 10px;
  margin: 0 -10px;
  border-radius: 8px;
  font-family: var(--font-mono);
  font-size: 17px;
  white-space: nowrap;
}

.row.selected {
  background: var(--surface-2);
  box-shadow: inset 4px 0 0 var(--accent);
}

.row.local .url {
  font-style: italic;
  color: var(--muted);
}

.actor.muted {
  color: var(--muted);
}

.row.head {
  height: 26px;
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--muted);
}

.actor {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-body);
  font-size: 17px;
  overflow: hidden;
}

.method {
  color: var(--accent-pale);
}

.url {
  overflow: hidden;
  text-overflow: ellipsis;
}

.status.s2 { color: var(--back); }
.status.s3 { color: var(--info); }
.status.s4 { color: var(--danger); }
.status.pending { color: var(--muted); }

.tag {
  justify-self: end;
  font-size: 14px;
  line-height: 1.3;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid var(--border);
  color: var(--muted);
}

.detail header .tag {
  margin-left: auto;
  font-family: var(--font-mono);
  font-weight: 400;
}

.label {
  margin: 8px 0 2px;
  font-family: var(--font-mono);
  font-size: 16px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--muted);
}

.label.waiting {
  animation: blink 1.4s ease-in-out infinite;
}

pre {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 20px;
  line-height: 1.4;
  white-space: pre;
}

.line {
  display: block;
  min-height: 1.4em;
}

.hi {
  color: var(--well-known);
}

.checks {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
  font-size: 22px;
  animation: arrive 0.5s ease 0.6s both;
}

.checks li {
  display: flex;
  gap: 10px;
  margin-top: 4px;
}

.ok {
  color: var(--back);
  font-weight: 700;
}

.aside {
  margin: 18px 0 0;
  font-size: 22px;
  color: var(--muted);
}

.summary {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 12px 24px;
  font-size: 24px;
}

.spec {
  font-family: var(--font-mono);
  color: var(--well-known);
}

.token {
  margin-bottom: 14px;
}

.jwt-header { color: var(--jwt-header); }
.jwt-payload { color: var(--jwt-payload); }
.jwt-signature { color: var(--jwt-signature); }

.claims {
  margin-top: 10px;
  color: var(--jwt-payload);
}

.claims .key {
  color: var(--text);
}

.claims .line.hi {
  color: var(--well-known);
}

.note {
  font-family: var(--font-body);
  font-size: 19px;
  color: var(--muted);
}

.fresh {
  animation: arrive 0.4s ease both;
}

.swap-enter-active,
.swap-leave-active {
  transition: opacity 0.25s ease;
}

.swap-enter-from,
.swap-leave-to {
  opacity: 0;
}

@keyframes arrive {
  from {
    opacity: 0;
  }
}

@keyframes blink {
  50% {
    opacity: 0.4;
  }
}

@keyframes turn {
  to {
    transform: rotate(360deg);
  }
}
</style>
