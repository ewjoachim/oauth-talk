<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { JWT } from "../data/jwt";

const { $clicks } = useSlideContext();

const [current, previous] = JWT.jwks.keys;
const short = (n: string) => `${n.slice(0, 8)}…`;
const NEXT = { kid: "vs-2027-05", n: "mT4wQb9Z…" };

function algParts(full: string) {
  return full
    .split(/(\[[^\]]*\])/)
    .filter(Boolean)
    .map((part) => (part.startsWith("[") ? { text: part.slice(1, -1), added: true } : { text: part, added: false }));
}

const HS = algParts("H[MAC + ]S[HA-]256");
const RS = algParts("R[SA + ]S[HA-]256");
const JWKS = algParts("J[SON ]W[eb ]K[ey ]S[et]");
</script>

<template>
  <div class="keys">
    <div class="row">
      <div class="alg" style="color: var(--front)">
        <div><TermPill color="var(--front)">HS256</TermPill> <span class="kind fade" :class="{ on: $clicks >= 1 }">(symmetric)</span></div>
        <div class="expansion" :class="{ on: $clicks >= 1 }"><template v-for="(part, i) in HS" :key="i"><span v-if="part.added" class="grow" :style="{ '--n': part.text.length }">{{ part.text }}</span><template v-else>{{ part.text }}</template></template></div>
      </div>
      <div class="holder">
        <RoleChip role="as">VisitStats</RoleChip>
        <span class="key secret">🔑 secret</span>
        <div class="caps"><span class="cap">sign</span><span class="cap">verify</span></div>
      </div>
      <div v-for="api in ['VisitStats API', 'Partner API']" :key="api" class="holder">
        <RoleChip role="api">{{ api }}</RoleChip>
        <span class="cap delegate">delegates to VisitStats</span>
      </div>
    </div>

    <div class="row fade" :class="{ on: $clicks >= 2 }">
      <div class="alg" style="color: var(--role-as)">
        <div><TermPill color="var(--role-as)">RS256</TermPill> <span class="kind fade" :class="{ on: $clicks >= 3 }">(asymmetric)</span></div>
        <div class="expansion" :class="{ on: $clicks >= 3 }"><template v-for="(part, i) in RS" :key="i"><span v-if="part.added" class="grow" :style="{ '--n': part.text.length }">{{ part.text }}</span><template v-else>{{ part.text }}</template></template></div>
      </div>
      <div class="holder">
        <RoleChip role="as">VisitStats</RoleChip>
        <span class="key private">🔒 private key</span>
        <div class="caps"><span class="cap">sign</span></div>
      </div>
      <div v-for="api in ['VisitStats API', 'Partner API']" :key="api" class="holder">
        <RoleChip role="api">{{ api }}</RoleChip>
        <span class="key public">🔑 public key</span>
        <div class="caps"><span class="cap">verify</span></div>
      </div>
    </div>

    <div class="jwks fade" :class="{ on: $clicks >= 4 }">
      <pre class="header-snippet">{ "alg": "RS256",
  "kid": <mark>"{{ current.kid }}"</mark> }</pre>
      <span class="match" aria-hidden="true">→</span>
      <div class="doc">
        <div class="jwks-title"><span class="jwks-name">JWKS<span class="colon" :class="{ on: $clicks >= 5 }">:</span></span><span class="jwks-def" :class="{ on: $clicks >= 5 }"><template v-for="(part, i) in JWKS" :key="i"><span v-if="part.added" class="grow" :style="{ '--n': part.text.length }">{{ part.text }}</span><template v-else>{{ part.text }}</template></template></span></div>
        <div class="url"><span class="method">GET</span> https://visitstats.example/.well-known/<span class="jwks-file">jwks.json</span></div>
        <pre>{ "keys": [
<span class="fade" :class="{ on: $clicks >= 6 }">  { "kid": "{{ NEXT.kid }}", "kty": "RSA", "n": "{{ NEXT.n }}" },
</span>  { "kid": <mark>"{{ current.kid }}"</mark>, "kty": "RSA", "n": "{{ short(current.n) }}" },
<span class="old" :class="{ gone: $clicks >= 6 }">  { "kid": "{{ previous.kid }}", "kty": "RSA", "n": "{{ short(previous.n) }}" }</span>
] }</pre>
      </div>
    </div>
  </div>
</template>

<style scoped>
.keys {
  position: absolute;
  inset: 250px 120px 50px;
  display: flex;
  flex-direction: column;
  gap: 44px;
}

.row {
  display: grid;
  grid-template-columns: 310px repeat(3, 1fr);
  align-items: start;
  gap: 32px;
}

.alg {
  padding-top: 8px;
  font-family: var(--font-mono);
  font-size: 30px;
  font-weight: 700;
  white-space: nowrap;
}

.kind {
  font-size: 20px;
  font-weight: 400;
  color: var(--muted);
}

.expansion {
  padding-left: 0.58em;
  opacity: 0;
  translate: 0 -100%;
  transition:
    translate 0.4s ease,
    opacity 0s linear 0.4s;
}

.expansion.on {
  opacity: 1;
  translate: 0 0;
  transition: translate 0.4s ease;
}

.grow {
  display: inline-block;
  vertical-align: bottom;
  overflow: hidden;
  white-space: pre;
  max-width: 0;
  font-weight: 400;
  color: #c4c1cc;
  transition: max-width 0.5s ease;
}

.expansion.on .grow {
  max-width: calc(var(--n) * 1ch);
  transition: max-width 0.5s ease 0.4s;
}

.holder {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  font-size: 28px;
  font-weight: 600;
}

.key {
  padding: 4px 16px;
  border-radius: 999px;
  border: 2px solid;
  font-family: var(--font-mono);
  font-size: 26px;
  font-weight: 400;
}

.key.secret {
  color: var(--front);
}

.key.private {
  color: var(--role-as);
}

.key.public {
  color: var(--accent-pale);
}

.caps {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.cap {
  padding: 4px 16px;
  border-radius: 999px;
  border: 2px solid;
  font-family: var(--font-mono);
  font-size: 26px;
  font-weight: 400;
  color: var(--text);
}

.cap.delegate {
  border-style: dashed;
  color: var(--muted);
}

.jwks {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 32px;
}

.jwks-title {
  display: flex;
  align-items: baseline;
  gap: 20px;
  margin-bottom: 14px;
}

.jwks-name,
.jwks-def {
  font-family: var(--font-mono);
  font-size: 40px;
  font-weight: 700;
  white-space: pre;
  color: var(--jwt-signature);
}

.jwks-def {
  opacity: 0;
  translate: calc(-5ch - 20px) 0;
  transition:
    translate 0.4s ease,
    opacity 0s linear 0.4s;
}

.colon {
  opacity: 0;
  transition: opacity 0.3s ease;
}

.colon.on {
  opacity: 1;
}

.jwks-def.on {
  opacity: 1;
  translate: 0 0;
  transition: translate 0.4s ease;
}

.jwks-def.on .grow {
  max-width: calc(var(--n) * 1ch);
  transition: max-width 0.5s ease 0.4s;
}

.jwks-file {
  font-weight: 700;
  white-space: nowrap;
}

.match {
  font-size: 40px;
  color: var(--muted);
}

.url {
  margin-bottom: 10px;
  font-family: var(--font-mono);
  font-size: 24px;
  color: var(--text);
}

.method {
  font-weight: 700;
}

pre {
  margin: 0;
  padding: 18px 24px;
  border-radius: 14px;
  background: var(--surface-2);
  border: 2px solid var(--border);
  font-family: var(--font-mono);
  font-size: 24px;
  line-height: 1.5;
  color: var(--text);
}

mark {
  padding: 0 4px;
  border-radius: 6px;
  background: rgba(255, 184, 107, 0.22);
  color: var(--jwt-signature);
}

.old {
  transition: opacity 0.5s ease;
}

.old.gone {
  opacity: 0.3;
  text-decoration: line-through;
}

.fade {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.fade.on {
  opacity: 1;
}
</style>
