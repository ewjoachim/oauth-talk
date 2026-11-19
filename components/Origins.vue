<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { computed } from "vue";

const { $clicks } = useSlideContext();

const STAGE_BY_CLICK = [0, 1, 2, 2, 3, 4, 5];
const stage = computed(() => STAGE_BY_CLICK[Math.min($clicks.value, STAGE_BY_CLICK.length - 1)]);

const reached = computed(() => {
  if ($clicks.value >= 4) return 3;
  if ($clicks.value >= 3) return 2;
  if ($clicks.value >= 1) return 1;
  return 0;
});

const schemes = [
  { name: "Google AuthSub", color: "#33bbff" },
  { name: "Yahoo! BBAuth", color: "#a973ff" },
  { name: "Flickr Auth", color: "#ff5c7a" },
  { name: "AOL OpenAuth", color: "#ffd166" },
];
</script>

<template>
  <div class="origins">
    <div class="content">
      <Transition name="swap" mode="out-in">
        <section v-if="stage === 0" key="before">
          <div class="kicker">2006</div>
          <h2>Everyone had their own scheme</h2>
          <div class="schemes">
            <div v-for="scheme in schemes" :key="scheme.name" class="scheme" :style="{ '--tint': scheme.color }">
              <strong>{{ scheme.name }}</strong>
              <span>own URLs</span><span>own params</span><span>own signatures</span>
            </div>
          </div>
          <p class="caption">Same problem, four incompatible answers. Every client implements all of them.</p>
          <div class="everyone-else">
            <span class="label">Everyone else</span>
            <span class="mini-field">email</span>
            <span class="mini-field">password</span>
          </div>
        </section>

        <section v-else-if="stage === 1" key="birth">
          <div class="kicker">2006 – 2007</div>
          <h2>An open standard for delegation</h2>
          <div class="pair">
            <div class="box">
              <div class="box-kicker">OpenID · 2005</div>
              <strong>Who you are</strong>
              <span>Log in anywhere; your identity is a URL.</span>
              <span class="aside">Not OpenID Connect.</span>
            </div>
            <div class="box missing">
              <div class="box-kicker">no open standard</div>
              <strong>What an app may do for you</strong>
              <span>Twitter wants third-party apps on its API. Ma.gnolia too.</span>
            </div>
          </div>
          <div class="birth">
            <span class="birth-name">OAuth Core 1.0</span>
            <span class="birth-date">October 2007 · Blaine Cook, Chris Messina, Larry Halff, …</span>
          </div>
        </section>

        <section v-else-if="stage === 2" key="oauth1">
          <div class="kicker">OAuth 1.0 · 2007</div>
          <h2>Today's dance, with signed calls</h2>
          <div class="legs">
            <div class="leg"><span class="num">1</span><strong>request token</strong><span>client → provider</span></div>
            <span class="leg-arrow">→</span>
            <div class="leg"><span class="num">2</span><strong>Bob approves</strong><span>on the provider's site</span></div>
            <span class="leg-arrow">→</span>
            <div class="leg third">
              <span class="num">3</span><strong>access token</strong><span>provider → client</span>
              <div class="sticker" :class="{ on: $clicks >= 3 }">
                <b>1.0a · 2009</b>
                <code>+ oauth_verifier</code>
              </div>
            </div>
          </div>
          <div class="signed">
            <pre><span class="method">GET</span> /v1/visits
Authorization: OAuth oauth_token="ad180jjd733klru7",
  oauth_signature_method="HMAC-SHA1",
  <mark>oauth_signature="wOJIO9A2W5mFwDgiDvZbTSMK%2FPY%3D"</mark></pre>
            <ul class="tradeoffs">
              <li class="plus">works without TLS</li>
              <li class="plus">a stolen token alone is useless</li>
              <li class="minus">one encoding slip = invalid signature</li>
            </ul>
          </div>
          <p class="lesson reveal" :class="{ on: $clicks >= 3 }">Bind the end of the flow to whoever started it.</p>
        </section>

        <section v-else-if="stage === 3" key="oauth2">
          <div class="kicker">2012 · RFC 6749 + RFC 6750</div>
          <h2>OAuth 2.0: simpler, so it won</h2>
          <div class="diff">
            <div class="dropped">
              <div class="box-kicker">dropped</div>
              <s>per-request signatures</s>
            </div>
            <ul class="instead">
              <li><b>TLS</b> does the protecting</li>
              <li>short-lived <b>bearer</b> tokens + <b>refresh</b> tokens</li>
              <li><b>authorization server</b> ≠ <b>resource server</b></li>
              <li>several <b>grant types</b> for different clients</li>
            </ul>
          </div>
        </section>

        <section v-else-if="stage === 4" key="hell">
          <div class="kicker">July 2012</div>
          <blockquote>
            “OAuth 2.0 is a bad protocol. <span class="nowrap">WS-* bad.</span> It is bad enough that I no longer want to be associated with it.”
          </blockquote>
          <p class="cite">Eran Hammer, lead editor, resigning: <i>OAuth 2.0 and the Road to Hell</i></p>
        </section>

        <section v-else key="ahead">
          <div class="kicker">2012 → today</div>
          <h2>The road ahead</h2>
          <p class="caption">Each grey slot is a small spec answering one question 2.0 left open.</p>
        </section>
      </Transition>
    </div>

    <div class="timeline-dock" :class="{ focus: stage === 5 }">
      <SpecTimeline :reached="reached" :future="stage === 5" />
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

.caption {
  margin: 0;
  font-size: 30px;
  color: var(--muted);
  text-wrap: balance;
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
  margin-bottom: 36px;
}

.scheme {
  padding: 30px 28px;
  border-radius: 20px;
  background: var(--surface);
  border-top: 6px solid var(--tint);
}

.scheme strong {
  display: block;
  font-family: var(--font-display);
  font-size: 34px;
  margin-bottom: 10px;
}

.scheme span {
  display: block;
  line-height: 1.5;
  font-family: var(--font-mono);
  font-size: 19px;
  color: var(--muted);
}

.everyone-else {
  margin-top: 64px;
  display: flex;
  align-items: center;
  gap: 18px;
}

.label {
  font-family: var(--font-display);
  font-size: 30px;
  font-weight: 700;
  margin-right: 12px;
}

.mini-field {
  padding: 12px 26px;
  border: 2px solid var(--danger);
  border-radius: 10px;
  color: var(--danger);
  font-size: 24px;
}

/* birth */
.pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 36px;
}

.box {
  padding: 32px 36px;
  border-radius: 22px;
  background: var(--surface);
  border: 2px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.box.missing {
  border-style: dashed;
  border-color: var(--accent);
  background: rgba(169, 115, 255, 0.08);
}

.box-kicker {
  font-family: var(--font-mono);
  font-size: 20px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--muted);
}

.box strong {
  font-family: var(--font-display);
  font-size: 42px;
}

.box span {
  font-size: 26px;
  color: var(--muted);
  line-height: 1.35;
}

.box .aside {
  font-size: 22px;
  font-style: italic;
}

.birth {
  margin-top: 72px;
  align-self: center;
  display: flex;
  align-items: baseline;
  gap: 24px;
  padding: 18px 36px;
  border-radius: 999px;
  background: var(--accent);
  color: #fff;
}

.birth-name {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 36px;
}

.birth-date {
  font-size: 22px;
  opacity: 0.9;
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
  flex: 1;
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

.leg span:not(.num) {
  font-size: 21px;
  color: var(--muted);
}

.leg-arrow {
  font-size: 40px;
  color: var(--muted);
}

.sticker {
  position: absolute;
  top: -62px;
  right: -26px;
  padding: 10px 18px;
  border-radius: 12px;
  background: #ffd166;
  color: #1b1530;
  rotate: 6deg;
  display: flex;
  flex-direction: column;
  box-shadow: 0 12px 24px -10px rgba(0, 0, 0, 0.6);
  opacity: 0;
  scale: 1.6;
  transition:
    opacity 0.3s ease,
    scale 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.sticker.on {
  opacity: 1;
  scale: 1;
}

.sticker b {
  color: inherit;
  font-family: var(--font-display);
  font-size: 24px;
}

.sticker code {
  padding: 0;
  background: none;
  color: inherit;
  font-family: var(--font-mono);
  font-size: 19px;
}

.signed {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 48px;
  align-items: center;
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
  display: grid;
  gap: 14px;
  font-size: 26px;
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

.lesson {
  margin: 44px 0 0;
  font-family: var(--font-display);
  font-size: 34px;
  font-weight: 700;
  color: #ffd166;
}

/* OAuth 2.0 */
.diff {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 60px;
  align-items: start;
}

.dropped {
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

.instead {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 22px;
  font-size: 36px;
}

.instead li::before {
  content: "→";
  margin-right: 18px;
  color: var(--accent);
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
</style>
