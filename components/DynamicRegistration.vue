<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { computed, onUnmounted, ref, watch } from "vue";
import { APIS, AS_URL, INSTALLS, REGISTERED_IDS, TOOL_DOMAINS, TOOLS } from "../data/openWorld";

const { $clicks } = useSlideContext();

const CELLS = TOOLS.length * APIS.length;
const cell = ref(0);
const filled = ref<number[]>([]);
let order: number[] = [];
const pressing = ref(false);
const issued = ref(false);
const sent = ref(false);
const root = ref<HTMLElement>();
const issuedValue = ref<HTMLElement>();
const flight = ref<{ x: number; y: number; moving: boolean; landed?: boolean } | null>(null);
let timers: ReturnType<typeof setTimeout>[] = [];

const counts = ref<number[][]>(INSTALLS.map((row) => [...row]));
const total = computed(() => counts.value.flat().reduce((sum, count) => sum + count, CELLS));
let growth: ReturnType<typeof setInterval> | undefined;

const tool = computed(() => TOOLS[Math.floor(cell.value / APIS.length)]);
const api = computed(() => APIS[cell.value % APIS.length]);
const clientId = computed(() => REGISTERED_IDS[Math.floor(cell.value / APIS.length)][cell.value % APIS.length]);

function stop() {
  timers.forEach(clearTimeout);
  timers = [];
  clearInterval(growth);
}

function grow() {
  counts.value = INSTALLS.map((row) => [...row]);
  growth = setInterval(() => {
    counts.value = counts.value.map((row, r) => row.map((count, c) => count + Math.round(Math.random() * INSTALLS[r][c] * 0.05)));
  }, 700);
}

function center(el: Element) {
  const box = root.value!.getBoundingClientRect();
  const scale = box.width / root.value!.offsetWidth;
  const rect = el.getBoundingClientRect();
  return { x: (rect.left + rect.width / 2 - box.left) / scale, y: (rect.top + rect.height / 2 - box.top) / scale };
}

function fly(index: number) {
  const target = root.value?.querySelectorAll(".cell")[index];
  if (!issuedValue.value || !target) return;
  const from = center(issuedValue.value);
  const to = center(target);
  flight.value = { ...from, moving: false };
  sent.value = true;
  requestAnimationFrame(() => requestAnimationFrame(() => (flight.value = { ...to, moving: true })));
}

function shuffled() {
  const cells = Array.from({ length: CELLS }, (_, i) => i);
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  return cells;
}

function register(step: number) {
  if (step === 0) {
    order = shuffled();
    filled.value = [];
  }
  const index = order[step];
  cell.value = index;
  pressing.value = false;
  issued.value = false;
  sent.value = false;
  flight.value = null;
  timers.push(setTimeout(() => (pressing.value = true), 450));
  timers.push(setTimeout(() => (issued.value = true), 1400));
  timers.push(setTimeout(() => fly(index), 1750));
  timers.push(setTimeout(() => ((filled.value = [...filled.value, index]), flight.value && (flight.value = { ...flight.value, landed: true })), 2400));
  timers.push(setTimeout(() => register((step + 1) % CELLS), step + 1 === CELLS ? 3700 : 2650));
}

watch(
  $clicks,
  (now) => {
    stop();
    flight.value = null;
    if (now === 0) register(0);
    if (now >= 3) grow();
  },
  { immediate: true },
);
onUnmounted(stop);
</script>

<template>
  <div ref="root" class="dcr">
    <section class="left">
      <RegistrationGrid
        :mode="$clicks >= 1 ? 'ids' : 'forms'"
        :installs="$clicks >= 3 ? counts : null"
        :filled="filled"
        :active="$clicks === 0 && !issued ? cell : -1"
      />
      <dl class="stats fade" :class="{ on: $clicks >= 3 }">
        <dt>Total clients</dt><dd><RollingNumber :value="total" /></dd>
        <dt>Storage</dt><dd>in databases</dd>
      </dl>
    </section>

    <section class="right">
      <div class="portal fade" :class="{ on: $clicks === 0 }">
        <Transition name="page" mode="out-in">
          <BrowserWindow :key="cell" :url="`developers.${api.toLowerCase()}.example/apps/new`">
            <div class="top"><div class="brand">{{ api }} <span>for developers</span></div><DevBadge still /></div>
            <div class="form">
              <span class="label">Name</span>
              <div class="field">{{ tool }}</div>
              <span class="label">Redirect URI</span>
              <div class="field mono">https://{{ TOOL_DOMAINS[tool] }}/cb</div>
              <div class="register">Register<ClickCursor v-if="pressing" :key="cell" class="cursor" /></div>
              <div class="issued" :class="{ on: issued }"><span class="label">client_id</span><span ref="issuedValue" class="mono value" :class="{ sent }">{{ clientId }}</span></div>
            </div>
          </BrowserWindow>
        </Transition>
      </div>
      <div class="endpoint fade" :class="{ on: $clicks >= 1 }">
        <span class="lane" />
        <div class="door">
          <span class="door-name">registration endpoint</span>
          <span class="door-path">/register</span>
        </div>
        <span class="since"><RoleChip role="as" class="owner">Botify</RoleChip><span>RFC 7591</span></span>
      </div>

      <div class="exchange fade" :class="{ on: $clicks >= 1 }">
        <pre><span class="method">POST</span> <span class="tint as">{{ AS_URL }}</span><span class="tint path">/register</span>
{ "client_name": <span class="tint good">"Notebook"</span>,
  "redirect_uris": [ "https://<span class="tint good">notebook.example</span>/cb" ],
  "logo_uri": "https://<span class="tint good">notebook.example</span>/logo.png" }</pre>
        <div class="response"><span class="status ok">201</span><span class="mono">{ "client_id": "c_8f3k2q" }</span></div>
      </div>

      <div class="exchange fade" :class="{ on: $clicks >= 2 }">
        <pre><span class="method">POST</span> <span class="tint as">{{ AS_URL }}</span><span class="tint path">/register</span>
{ "client_name": <span class="tint evil">"Botify"</span>,
  "redirect_uris": [ "https://<span class="tint evil">evil.example</span>/cb" ],
  "logo_uri": "https://<span class="tint evil">evil.example</span>/botify.png" }</pre>
        <div class="response"><span class="status ok">201</span><span class="mono">{ "client_id": "c_m4l1c3" }</span><span class="note bad">accepted, like any other</span></div>
      </div>
    </section>

    <span v-if="flight" class="flight" :class="{ moving: flight.moving, landed: flight.landed }" :style="{ translate: `${flight.x}px ${flight.y}px` }">{{ clientId }}</span>
  </div>
</template>

<style scoped>
.dcr {
  position: absolute;
  inset: 260px 120px 60px;
  display: grid;
  grid-template-columns: 760px 1fr;
  gap: 60px;
}

.left {
  display: grid;
  align-content: start;
  gap: 34px;
}

.endpoint {
  display: flex;
  white-space: nowrap;
  align-items: center;
  gap: 0;
}

.lane {
  position: relative;
  width: 140px;
  margin-right: 18px;
  border-top: 4px solid var(--back);
}

.lane::after {
  content: "";
  position: absolute;
  right: -16px;
  top: -12px;
  border: 10px solid transparent;
  border-left: 16px solid var(--back);
  border-right: none;
}

.door {
  flex: none;
  display: grid;
  justify-items: center;
  gap: 4px;
  padding: 16px 36px;
  border: 2px solid var(--accent-soft);
  border-radius: 18px;
  background: var(--bg);
}

.door-name {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 30px;
}

.door-path {
  font-family: var(--font-mono);
  font-size: 22px;
  color: var(--back);
}

.since {
  margin-left: 30px;
  display: grid;
  justify-items: start;
  gap: 10px;
  font-size: 22px;
  color: var(--muted);
}

.owner {
  font-size: 26px;
  font-weight: 600;
  color: var(--text);
}

.page-enter-active,
.page-leave-active {
  transition:
    opacity 0.22s ease,
    translate 0.22s ease;
}

.page-enter-from {
  opacity: 0;
  translate: 0 40px;
}

.page-leave-to {
  opacity: 0;
  translate: 0 -40px;
}

.portal {
  position: absolute;
  inset: 0 0 auto;
}

.portal :deep(.page) {
  padding: 24px 32px 28px;
}

.top {
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.brand {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 30px;
  color: var(--role-as);
}

.brand span {
  font-weight: 500;
  color: var(--muted);
}

.form {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: 16px 20px;
}

.label {
  font-size: 22px;
  font-weight: 600;
  color: var(--accent-pale);
}

.field {
  padding: 10px 18px;
  border: 2px solid var(--border);
  border-radius: 12px;
  background: var(--bg);
  font-size: 24px;
}

.register {
  position: relative;
  grid-column: 2;
  justify-self: end;
  padding: 12px 28px;
  border-radius: 12px;
  background: var(--role-as);
  color: #1b1530;
  font-size: 24px;
  font-weight: 700;
}

.cursor {
  left: 60%;
  top: 55%;
}

.issued {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 20px;
  font-size: 24px;
  color: var(--accent-pale);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.issued.on {
  opacity: 1;
}

.value.sent {
  opacity: 0;
}

.flight {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 4;
  padding: 4px 14px;
  border: 2px solid var(--border);
  border-radius: 999px;
  background: var(--bg);
  transform: translate(-50%, -50%);
  font-family: var(--font-mono);
  font-size: 20px;
  color: var(--accent-pale);
  pointer-events: none;
}

.flight.moving {
  transition: translate 0.6s cubic-bezier(0.65, 0, 0.35, 1);
}

.flight.landed {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.stats {
  margin: 0;
  display: grid;
  grid-template-columns: auto auto;
  justify-content: start;
  gap: 10px 24px;
  font-size: 26px;
}

.stats dt {
  color: var(--muted);
}

.stats dd {
  margin: 0;
  font-weight: 700;
  color: var(--danger);
}

.right {
  position: relative;
  display: grid;
  align-content: start;
  gap: 40px;
}

.exchange {
  display: grid;
  gap: 14px;
}

pre {
  margin: 0;
  padding: 16px 22px;
  border-radius: 14px;
  background: var(--surface-2);
  border: 2px solid var(--border);
  font-family: var(--font-mono);
  font-size: 22px;
  line-height: 1.5;
  color: var(--text);
}

.tint {
  border-radius: 4px;
}

.tint.as {
  color: var(--role-as);
  background: rgba(255, 143, 171, 0.2);
  box-shadow: 0 0 0 4px rgba(255, 143, 171, 0.2);
}

.tint.path {
  margin-left: 10px;
  color: var(--back);
  background: rgba(153, 235, 71, 0.15);
  box-shadow: 0 0 0 4px rgba(153, 235, 71, 0.15);
}

.tint.good {
  color: var(--accent-pale);
  background: rgba(169, 115, 255, 0.25);
  box-shadow: 0 0 0 4px rgba(169, 115, 255, 0.25);
}

.tint.evil {
  color: var(--jwt-signature);
  font-weight: 700;
  background: rgba(255, 184, 107, 0.2);
  box-shadow: 0 0 0 4px rgba(255, 184, 107, 0.2);
}

.method {
  font-weight: 700;
}

.response {
  display: flex;
  align-items: center;
  gap: 18px;
  padding-left: 22px;
  font-size: 22px;
}

.mono {
  font-family: var(--font-mono);
}

.status {
  padding: 2px 14px;
  border-radius: 999px;
  border: 2px solid;
  font-family: var(--font-mono);
  font-weight: 700;
}

.status.ok {
  color: var(--back);
}

.bad {
  color: var(--danger);
  font-weight: 700;
}

.note {
  font-family: var(--font-body);
}

.fade {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.fade.on {
  opacity: 1;
}
</style>
