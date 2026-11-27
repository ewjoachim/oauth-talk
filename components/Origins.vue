<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { TIMELINE } from "../data/timeline";

const { $clicks } = useSlideContext();

const STAGE_BY_CLICK = [0, 1, 1, 2, 2, 2, 2, 2, 2, 4, 3, 5];
const stage = computed(() => STAGE_BY_CLICK[Math.min($clicks.value, STAGE_BY_CLICK.length - 1)]);

const position = (name: string) => TIMELINE.findIndex((entry) => entry.name === name);

const lit = computed(() => {
  if ($clicks.value >= 10) return ["OAuth 1.0", "OAuth 1.0a", "OAuth 2.0"].map(position);
  if ($clicks.value >= 8) return ["OAuth 1.0", "OAuth 1.0a"].map(position);
  if ($clicks.value >= 2) return ["OAuth 1.0"].map(position);
  return [];
});

const GOOGLE = ["#4285f4", "#ea4335", "#fbbc05", "#4285f4", "#34a853", "#ea4335"];

const schemes = [
  { name: "AuthSub", tint: "#4285f4", mark: [..."Google"].map((ch, i) => ({ ch, color: GOOGLE[i] })) },
  { name: "BBAuth", tint: "#ff0033", mark: [{ ch: "Yahoo!", color: "#ff3355" }] },
  { name: "Flickr Auth", tint: "#ff0084", mark: [{ ch: "flick", color: "#3388ff" }, { ch: "r", color: "#ff0084" }] },
  { name: "OpenAuth", tint: "#3d8ee8", mark: [{ ch: "AOL", color: "#5aa2ff" }] },
];

const OPENID_STACK = ["XML", "XRDS", "Yadis", "XRI"];

const WS_SPECS = [
  "Security", "Trust", "Federation", "Policy", "SecureConversation", "Addressing",
  "ReliableMessaging", "SecurityPolicy", "Coordination", "AtomicTransaction", "BusinessActivity",
  "MetadataExchange", "PolicyAttachment", "Discovery", "Eventing", "Transfer",
];

const wsIndex = ref(0);
const wsMeasure = ref<HTMLElement>();
const wsWidth = ref<number>();
watch(
  [wsIndex, wsMeasure],
  () => {
    if (wsMeasure.value) wsWidth.value = wsMeasure.value.offsetWidth;
  },
  { flush: "post" },
);
let wsTimer: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
  wsTimer = setInterval(() => (wsIndex.value = (wsIndex.value + 1) % WS_SPECS.length), 900);
});
onUnmounted(() => clearInterval(wsTimer));
</script>

<template>
  <div class="origins">
    <div class="content">
      <Transition name="swap" mode="out-in" :duration="{ enter: 350, leave: stage === 5 ? 750 : 350 }">
        <section v-if="stage === 0" key="before">
          <div class="kicker">2006</div>
          <h2>To each their own</h2>
          <div class="schemes">
            <div v-for="scheme in schemes" :key="scheme.name" class="scheme" :style="{ '--tint': scheme.tint }">
              <div class="wordmark"><span v-for="part in scheme.mark" :key="part.ch" :style="{ color: part.color }">{{ part.ch }}</span></div>
              <strong>{{ scheme.name }}</strong>
              <span>own URLs</span><span>own params</span><span>own signatures</span>
            </div>
          </div>
          <div class="everyone-else">
            <span class="label">Everyone else</span>
            <div class="fields">
              <span class="field-label">login</span>
              <div class="mini-field">bob@acme.com</div>
              <span class="field-label">password</span>
              <div class="mini-field secret">••••••••••••</div>
            </div>
          </div>
        </section>

        <section v-else-if="stage === 1" key="birth">
          <h2>Auth<span class="blank" aria-label="…" />ation standards</h2>
          <div class="pair">
            <div class="box">
              <div class="bar versions"><span>OpenID 1.0 · 2005</span><span class="later">2.0 · 2007</span></div>
              <div class="body">
                <strong>Authentication (SSO)</strong>
                <span>Log in anywhere; your identity is a URL.</span>
                <div class="stack"><code v-for="tech in OPENID_STACK" :key="tech">{{ tech }}</code></div>
              </div>
            </div>
            <div class="slot">
              <div class="box missing">
                <div class="bar">no open standard</div>
                <div class="body">
                  <strong>Authorization</strong>
                  <span>Use features of site A in site B.</span>
                </div>
              </div>
              <div class="box oauth" :class="{ on: $clicks >= 2 }">
                <div class="bar">OAuth Core 1.0 · October 2007</div>
                <div class="body">
                  <strong>Authorization</strong>
                  <span>Use features of site A in site B.</span>
                  <span class="authors">Blaine Cook, Chris Messina, Larry Halff, …</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section v-else-if="stage === 2" key="oauth1">
          <div class="kicker">OAuth 1.0 · 2007</div>
          <h2>A dance, with signed calls</h2>
          <div class="legs" :class="{ broken: $clicks === 7 }">
            <div class="leg"><span class="num">1</span><strong>request token</strong><div class="sub"><RoleChip role="client">Botify</RoleChip>asks<RoleChip role="as">VisitStats</RoleChip></div></div>
            <span class="leg-arrow">→</span>
            <div class="leg"><span class="num">2</span><strong>User approves</strong><div class="sub"><RoleChip role="user">user</RoleChip>at<RoleChip role="as">VisitStats</RoleChip></div></div>
            <span class="leg-arrow">→</span>
            <div class="leg">
              <span class="num">3</span><strong>access token</strong><div class="sub"><RoleChip role="as">VisitStats</RoleChip>sends to<RoleChip role="client">Botify</RoleChip></div>
            </div>
            <div class="stamp" :class="{ on: $clicks >= 7 }">
              <b>⚠ Security hole</b>
              <span>April 2009</span>
            </div>
            <div class="patch" :class="{ on: $clicks >= 8 }">
              <b>1.0a</b>
              <span>June 2009</span>
            </div>
          </div>
          <div class="signed">
            <pre><span class="method">GET</span> /v1/visits
Authorization: OAuth oauth_token="ad180jjd733klru7",
  oauth_signature_method="HMAC-SHA1",
  <mark>oauth_signature="wOJIO9A2W5mFwDgiDvZbTSMK%2FPY%3D"</mark></pre>
            <ul class="tradeoffs">
              <li class="plus reveal" :class="{ on: $clicks >= 4 }">no HTTPS needed (2007!)</li>
              <li class="plus reveal" :class="{ on: $clicks >= 5 }">a stolen token alone is useless</li>
              <li class="minus reveal" :class="{ on: $clicks >= 6 }">Encoding is hard to get right</li>
            </ul>
          </div>
        </section>

        <section v-else-if="stage === 3" key="oauth2" class="oauth2">
          <div class="kicker">2012 · RFC 6749 + RFC 6750</div>
          <h2>OAuth 2.0: simpler, so it won</h2>
          <div class="diff">
            <div class="swap">
              <div class="dropped">
                <div class="box-kicker">dropped</div>
                <s>per-request signatures</s>
              </div>
              <div class="added">
                <div class="box-kicker">added</div>
                <span><b>HTTPS</b> does the protecting</span>
              </div>
            </div>
            <div class="brought">
              <div class="box-kicker">and brought</div>
              <ConceptTrack current="none" big :dimmed="['pkce']" />
            </div>
          </div>
        </section>

        <section v-else-if="stage === 4" key="hell">
          <div class="kicker">July 2012</div>
          <blockquote>
            “OAuth 2.0 is a bad protocol. <span class="nowrap ws">WS-* bad.<svg class="ws-arrow" viewBox="0 0 44 300" aria-hidden="true"><path d="M40 4 C 14 4, 10 10, 10 40 L 10 262 C 10 290, 16 292, 34 292" /><path d="M26 284 L 36 292 L 26 300" /></svg><div class="ws-card"><span class="ws-prefix">WS-</span><span class="ws-slot" :style="wsWidth ? { width: `${wsWidth}px` } : {}"><Transition name="ws-swap" mode="out-in"><span :key="wsIndex" class="ws-suffix">{{ WS_SPECS[wsIndex] }}</span></Transition></span><span ref="wsMeasure" class="ws-measure" aria-hidden="true">{{ WS_SPECS[wsIndex] }}</span></div></span> It is bad enough that I no longer want to be associated with it.”
          </blockquote>
          <p class="cite">Eran Hammer, lead editor, resigning: <i>OAuth 2.0 and the Road to Hell</i></p>
        </section>

        <section v-else key="ahead">
          <div class="kicker">2012 → today</div>
          <h2>The road ahead</h2>
        </section>
      </Transition>
    </div>

    <Transition name="strip">
      <ConceptTrack v-if="stage === 5" current="none" />
    </Transition>
    <div class="timeline-dock" :class="{ focus: stage === 5 }">
      <SpecTimeline :lit="lit" :future="stage === 5" />
    </div>
  </div>
</template>

<style scoped>
.origins {
  position: absolute;
  inset: 0;
}

.content {
  position: absolute;
  inset: 90px 120px 260px;
}

section {
  height: 100%;
  display: flex;
  flex-direction: column;
}

h2 {
  margin: 8px 0 40px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 68px;
  line-height: 1.05;
  text-wrap: balance;
}

.blank {
  display: inline-block;
  width: 1.5em;
  height: 0.78em;
  margin: 0 0.08em;
  border: 3px dashed var(--border);
  border-radius: 10px;
  vertical-align: -0.04em;
}

b {
  color: var(--accent-pale);
  font-weight: 600;
}

/* before */
.schemes {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 28px;
}

.scheme {
  padding: 26px 28px 28px;
  border-radius: 20px;
  background: var(--surface);
  border-top: 6px solid var(--tint);
}

.wordmark {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 50px;
  line-height: 1.1;
  letter-spacing: -0.01em;
  margin-bottom: 8px;
}

.scheme strong {
  display: block;
  font-family: var(--font-display);
  font-size: 28px;
  margin-bottom: 10px;
}

.scheme > span {
  display: block;
  line-height: 1.5;
  font-family: var(--font-mono);
  font-size: 19px;
  color: var(--muted);
}

.everyone-else {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
}

.label {
  font-family: var(--font-display);
  font-size: 48px;
  font-weight: 700;
  margin-bottom: 6px;
}

.fields {
  display: grid;
  grid-template-columns: auto 520px;
  align-items: center;
  gap: 18px 24px;
  margin-left: -170px;
}

.field-label {
  justify-self: end;
  font-size: 26px;
  font-weight: 600;
  color: var(--accent-pale);
}

.mini-field {
  width: 520px;
  box-sizing: border-box;
  padding: 16px 22px;
  border: 2px solid var(--danger);
  border-radius: 12px;
  background: var(--bg);
  font-size: 26px;
  color: var(--text);
}

.mini-field.secret {
  letter-spacing: 0.12em;
}

/* birth */
.pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 36px;
}

.slot {
  position: relative;
  display: grid;
}

.box {
  border-radius: 22px;
  background: var(--surface);
  border: 2px solid var(--border);
  overflow: hidden;
}

.bar {
  padding: 16px 36px;
  background: var(--surface-2);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 34px;
  color: var(--text);
}

.bar.versions {
  display: flex;
  justify-content: space-between;
}

.bar .later {
  color: var(--muted);
}

.body {
  padding: 26px 36px 32px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.box strong {
  font-family: var(--font-display);
  font-size: 46px;
}

.body span {
  font-size: 28px;
  color: var(--muted);
  line-height: 1.35;
}

.stack {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.stack code {
  padding: 6px 14px;
  border-radius: 8px;
  background: var(--bg);
  border: 1px solid var(--border);
  color: var(--accent-pale);
  font-family: var(--font-mono);
  font-size: 21px;
}

.box.missing {
  border-style: dashed;
  border-color: var(--accent);
  background: rgba(169, 115, 255, 0.06);
}

.box.missing .bar {
  background: none;
  color: var(--muted);
  font-family: var(--font-mono);
  font-weight: 400;
  font-size: 24px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  padding-top: 22px;
  padding-bottom: 0;
}

.box.oauth {
  position: absolute;
  inset: 0;
  border-color: var(--accent);
  background: #2a1f47;
  box-shadow: 0 30px 60px -24px rgba(169, 115, 255, 0.55);
  opacity: 0;
  translate: -120px 360px;
  rotate: -4deg;
  transition:
    opacity 0.4s ease,
    translate 0.8s cubic-bezier(0.22, 1, 0.36, 1),
    rotate 0.8s cubic-bezier(0.22, 1, 0.36, 1);
}

.box.oauth.on {
  opacity: 1;
  translate: 0 0;
  rotate: 0deg;
}

.box.oauth .bar {
  background: var(--accent);
  color: #fff;
}

.box.oauth span {
  color: var(--accent-pale);
}

.box.oauth .authors {
  font-size: 22px;
  color: var(--muted);
}

.box-kicker {
  font-family: var(--font-mono);
  font-size: 20px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--muted);
}

/* OAuth 1.0 */
.legs {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 36px;
}

.leg {
  position: relative;
  flex: 1 1 auto;
  padding: 22px 28px;
  border-radius: 20px;
  background: var(--surface);
  border: 2px solid var(--border);
  display: grid;
  grid-template-columns: auto 1fr;
  column-gap: 18px;
  align-items: center;
}

.leg .num {
  grid-row: span 2;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--surface-2);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 26px;
}

.leg strong {
  font-family: var(--font-display);
  font-size: 32px;
}

.leg .sub {
  white-space: nowrap;
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 22px;
  color: var(--muted);
}

.leg-arrow {
  font-size: 40px;
  color: var(--muted);
}

.legs {
  position: relative;
}

.legs .leg {
  transition: border-color 0.4s ease;
}

.legs.broken .leg {
  border-color: var(--danger);
}

.stamp,
.patch {
  position: absolute;
  top: 50%;
  left: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  border-radius: 14px;
  opacity: 0;
  transition:
    opacity 0.25s ease,
    scale 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.stamp {
  padding: 14px 40px;
  border: 5px solid var(--danger);
  background: var(--bg);
  color: var(--danger);
  translate: -50% -50%;
  rotate: -5deg;
  scale: 1.8;
}

.patch {
  padding: 12px 36px;
  background: #ffd166;
  color: #1b1530;
  box-shadow: 0 16px 30px -10px rgba(0, 0, 0, 0.7);
  translate: -50% -50%;
  rotate: 4deg;
  scale: 1.8;
}

.stamp.on,
.patch.on {
  opacity: 1;
  scale: 1;
}

.stamp b,
.patch b {
  color: inherit;
  font-family: var(--font-display);
  font-size: 46px;
  font-weight: 700;
  line-height: 1.1;
}

.stamp span,
.patch span {
  font-family: var(--font-mono);
  font-size: 22px;
}

.signed {
  display: flex;
  flex-direction: column;
  gap: 36px;
}

pre {
  margin: 0;
  padding: 26px 30px;
  border-radius: 18px;
  background: var(--surface-2);
  border: 2px solid var(--border);
  font-family: var(--font-mono);
  font-size: 23px;
  line-height: 1.55;
  color: var(--text);
  white-space: pre;
}

.method {
  font-weight: 700;
}

mark {
  background: rgba(255, 209, 102, 0.18);
  color: #ffd166;
  border-radius: 4px;
}

.tradeoffs {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  justify-content: space-between;
  font-family: var(--font-display);
  font-size: 34px;
  font-weight: 500;
  white-space: nowrap;
}

.tradeoffs li {
  margin: 0;
  padding: 0;
}

.tradeoffs li::before {
  display: inline-block;
  width: 36px;
  font-weight: 700;
}

.plus::before {
  content: "+";
  color: var(--back);
}

.minus::before {
  content: "−";
  color: var(--danger);
}

/* OAuth 2.0 */
.diff {
  display: flex;
  gap: 140px;
  align-items: flex-start;
}

.swap {
  display: flex;
  flex-direction: column;
  gap: 36px;
}

.dropped,
.added {
  padding: 30px 34px;
  border-radius: 22px;
  border: 2px dashed var(--danger);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dropped s {
  white-space: nowrap;
  font-family: var(--font-display);
  font-size: 36px;
  color: var(--muted);
  text-decoration-color: var(--danger);
  text-decoration-thickness: 4px;
}

.added {
  border: 2px solid #7fc79a;
}

.added span {
  white-space: nowrap;
  font-family: var(--font-display);
  font-size: 36px;
  color: var(--text);
}

.added b {
  color: #8fe3a8;
}

.brought {
  display: flex;
  flex-direction: column;
  gap: 28px;
  padding-top: 30px;
}

.brought :deep(.concept-track) {
  display: grid;
  grid-template-rows: repeat(4, auto);
  grid-auto-flow: column;
  gap: 22px 60px;
  font-size: 38px;
}

.brought :deep(li) {
  color: var(--text);
}

.brought :deep(li:not(.done):not(.current) .shapes) {
  opacity: 1;
}

.brought :deep(.mark) {
  width: 44px;
  height: 44px;
  border-radius: 11px;
  border-color: var(--border);
}

/* quote */
blockquote {
  max-width: 1500px;
  background: none;
  color: var(--text);
  margin: 40px 0 36px;
  padding: 0 0 0 48px;
  border-left: 8px solid var(--danger);
  font-family: var(--font-display);
  font-size: 64px;
  font-weight: 500;
  line-height: 1.2;
  text-wrap: balance;
}

.cite {
  margin: 0 0 0 56px;
  font-size: 28px;
  color: var(--muted);
}

.nowrap {
  white-space: nowrap;
}

.ws {
  position: relative;
}

.ws-arrow {
  position: absolute;
  left: -44px;
  top: 38px;
  width: 44px;
  height: 300px;
  fill: none;
  stroke: var(--muted);
  stroke-width: 2.5;
  stroke-dasharray: 6 6;
  stroke-linecap: round;
  stroke-linejoin: round;
  animation: ws-in 0.6s ease 1s both;
}

.ws-arrow path + path {
  stroke-dasharray: none;
}

.ws-card {
  position: absolute;
  left: 0;
  top: 300px;
  width: max-content;
  padding: 22px 36px;
  border: 2px solid var(--border);
  border-radius: 18px;
  background: var(--surface);
  font-family: var(--font-mono);
  font-size: 54px;
  font-weight: 400;
  line-height: 1.2;
  color: var(--muted);
  animation: ws-in 0.6s ease 1.2s both;
}

.ws-prefix {
  color: var(--text);
}

.ws-slot {
  display: inline-block;
  vertical-align: bottom;
  transition: width 0.35s cubic-bezier(0.65, 0, 0.35, 1);
}

.ws-suffix {
  display: inline-block;
  color: var(--accent-pale);
}

.ws-measure {
  position: absolute;
  visibility: hidden;
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .ws-slot {
    transition: none;
  }
}

.ws-swap-enter-active,
.ws-swap-leave-active {
  transition:
    opacity 0.18s ease,
    translate 0.18s ease;
}

.ws-swap-enter-from {
  opacity: 0;
  translate: 0 0.4em;
}

.ws-swap-leave-to {
  opacity: 0;
  translate: 0 -0.4em;
}

@keyframes ws-in {
  from {
    opacity: 0;
  }
}

/* timeline */
.timeline-dock {
  position: absolute;
  left: 120px;
  right: 120px;
  bottom: 70px;
  transition:
    translate 0.9s cubic-bezier(0.65, 0, 0.35, 1),
    scale 0.9s cubic-bezier(0.65, 0, 0.35, 1);
  transform-origin: center bottom;
}

.timeline-dock.focus {
  translate: 0 -260px;
  scale: 1.12;
}

.swap-enter-active,
.swap-leave-active {
  transition:
    opacity 0.35s ease,
    translate 0.35s ease;
}

.swap-enter-from {
  opacity: 0;
  translate: 0 24px;
}

.swap-leave-to {
  opacity: 0;
  translate: 0 -24px;
}

.oauth2.swap-leave-to {
  opacity: 1;
  translate: none;
}

.oauth2.swap-leave-active > :not(.diff),
.oauth2.swap-leave-active .swap {
  transition: opacity 0.35s ease;
}

.oauth2.swap-leave-to > :not(.diff),
.oauth2.swap-leave-to .swap {
  opacity: 0;
}

.oauth2.swap-leave-active .brought {
  transition:
    translate 0.7s cubic-bezier(0.65, 0, 0.35, 1),
    scale 0.7s cubic-bezier(0.65, 0, 0.35, 1),
    opacity 0.7s ease-in;
}

.oauth2.swap-leave-to .brought {
  translate: 347px -561px;
  scale: 0.2;
  opacity: 0;
}

.strip-enter-active {
  transition: opacity 0.4s 0.5s ease;
}

.strip-enter-from {
  opacity: 0;
}
</style>
