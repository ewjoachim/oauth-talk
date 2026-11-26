<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { computed } from "vue";
import { JWT } from "../data/jwt";

type Role = "user" | "client" | "as" | "api";

const { $clicks } = useSlideContext();

const split = computed(() => $clicks.value >= 2);
const tampered = computed(() => $clicks.value >= 7);

const ANNOTATIONS: Record<string, { role?: Role; label: string }> = {
  iss: { role: "as", label: "VisitStats" },
  sub: { role: "user", label: "Bob" },
  aud: { role: "api", label: "VisitStats API" },
  client_id: { role: "client", label: "Botify" },
  iat: { label: "1 Dec 2026, 08:00 UTC" },
  exp: { label: "09:00, an hour later" },
};

const FULL_KEYS: Record<string, string> = {
  iss: "iss[uer]",
  sub: "sub[ject]",
  aud: "aud[ience]",
  iat: "i[ssued ]at",
  exp: "exp[iration time]",
  jwt: "J[SON ]W[eb ]T[oken]",
};

function keyParts(key: string) {
  return (FULL_KEYS[key] ?? key)
    .split(/(\[[^\]]*\])/)
    .filter(Boolean)
    .map((part) => (part.startsWith("[") ? { text: part.slice(1, -1), added: true } : { text: part, added: false }));
}

const PER_ROW = 122;

const rows = computed(() => {
  const pieces = [
    { cls: "jwt-header", text: JWT.segments.header },
    { cls: "dot", text: "." },
    { cls: tampered.value ? "jwt-payload tampered" : "jwt-payload", text: tampered.value ? JWT.segments.tamperedPayload : JWT.segments.payload },
    { cls: "dot", text: "." },
    { cls: "jwt-signature", text: JWT.segments.signature },
  ];
  const result: { cls: string; text: string }[][] = [[]];
  let used = 0;
  for (const piece of pieces) {
    let rest = piece.text;
    while (rest) {
      if (used === PER_ROW) {
        result.push([]);
        used = 0;
      }
      const take = rest.slice(0, PER_ROW - used);
      result.at(-1)!.push({ cls: piece.cls, text: take });
      used += take.length;
      rest = rest.slice(take.length);
    }
  }
  return result;
});

const show = (value: string | number) => JSON.stringify(value);

function tint(key: string) {
  const role = ANNOTATIONS[key]?.role;
  return role && $clicks.value >= 5 ? `tint ${role}` : "";
}

const payloadLines = computed(() =>
  Object.entries(tampered.value ? JWT.tamperedPayload : JWT.payload).map(([key, value]) => ({
    key,
    value: show(value),
    edited: tampered.value && value !== JWT.payload[key as keyof typeof JWT.payload],
  })),
);
</script>

<template>
  <div class="decoder">
    <div class="definition"><span class="name">JWT<span class="colon" :class="{ on: $clicks >= 1 }">:</span></span><span class="meaning" :class="{ on: $clicks >= 1 }"><template v-for="(part, i) in keyParts('jwt')" :key="i"><span v-if="part.added" class="grow" :style="{ '--n': part.text.length }">{{ part.text }}</span><template v-else>{{ part.text }}</template></template></span></div>
    <p class="token" :class="{ split }" :style="{ '--per-row': PER_ROW }">
      <span v-for="(row, r) in rows" :key="r" class="row" :class="{ squeeze: row.some((piece) => piece.cls === 'dot') }"><span v-for="(piece, i) in row" :key="i" :class="piece.cls">{{ piece.text }}</span></span>
    </p>

    <div class="panels fade" :class="{ on: split }">
      <section class="header">
        <div class="part">header</div>
        <pre class="fade" :class="{ on: $clicks >= 3 }">{
<template v-for="(value, key, i) in JWT.header" :key="key">  <span class="key">"{{ key }}"</span>: <span :class="{ kid: key === 'kid' && $clicks >= 6 }">{{ show(value) }}</span>{{ i < 2 ? "," : "" }}
</template>}</pre>
      </section>

      <section class="payload">
        <div class="part">payload</div>
        <div class="fade" :class="{ on: $clicks >= 4 }">
          <div class="json">{</div>
          <div v-for="(line, i) in payloadLines" :key="line.key" class="json line">
            <span>  <span class="key">"<template v-for="(part, p) in keyParts(line.key)" :key="p"><span v-if="part.added" class="grow" :class="{ on: $clicks >= 5 }" :style="{ '--n': part.text.length }">{{ part.text }}</span><span v-else :class="{ original: FULL_KEYS[line.key], on: $clicks >= 5 }">{{ part.text }}</span></template>"</span>: <span :class="[tint(line.key), { edited: line.edited }]">{{ line.value }}</span>{{ i < payloadLines.length - 1 ? "," : "" }}</span>
            <span v-if="ANNOTATIONS[line.key]" class="note fade" :class="{ on: $clicks >= 5 }">
              <RoleChip v-if="ANNOTATIONS[line.key].role" :role="ANNOTATIONS[line.key].role!">{{ ANNOTATIONS[line.key].label }}</RoleChip>
              <span v-else class="plain">{{ ANNOTATIONS[line.key].label }}</span>
            </span>
          </div>
          <div class="json">}</div>
        </div>
      </section>

      <section class="signature">
        <div class="part">signature</div>
        <div class="fade" :class="{ on: $clicks >= 6 }">
          <div class="formula">
            <div>RS256(</div>
            <div class="arg"><span class="jwt-header">header</span>.<span class="jwt-payload">payload</span>,</div>
            <div class="arg"><RoleChip role="as">private key</RoleChip></div>
            <div>)</div>
          </div>
          <div class="verdicts">
            <div class="verdict ok fade" :class="{ on: !tampered }">✓ <RoleChip role="as">public key</RoleChip> <span class="kid">{{ JWT.header.kid }}</span></div>
            <div class="verdict no fade" :class="{ on: tampered }">✕ doesn't match</div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.decoder {
  position: absolute;
  inset: 230px 120px 50px;
  display: flex;
  flex-direction: column;
  gap: 36px;
}

.definition {
  display: flex;
  align-items: baseline;
  gap: 20px;
  margin-bottom: -16px;
}

.name,
.meaning {
  font-family: var(--font-mono);
  font-size: 40px;
  font-weight: 700;
  white-space: pre;
  color: var(--accent-pale);
}

.colon {
  opacity: 0;
  transition: opacity 0.3s ease;
}

.colon.on {
  opacity: 1;
}

.meaning {
  opacity: 0;
  translate: calc(-4ch - 20px) 0;
  transition:
    translate 0.4s ease,
    opacity 0s linear 0.4s;
}

.meaning.on {
  opacity: 1;
  translate: 0 0;
  transition: translate 0.4s ease;
}

.meaning .grow {
  font-weight: 400;
  color: #c4c1cc;
}

.meaning.on .grow {
  max-width: calc(var(--n) * 1ch);
  transition: max-width 0.5s ease 0.4s;
}

.token {
  margin: 0;
  padding: 22px 28px;
  border-radius: 18px;
  background: var(--surface);
  border: 2px solid var(--border);
  font-family: var(--font-mono);
  font-size: 22px;
  line-height: 1.5;
  color: var(--accent-pale);
  --dot-size: 1.7;
  --dot-gap: 0.4;
}

.token .row {
  display: block;
  white-space: pre;
  transform-origin: 0 50%;
  transition: scale 0.5s ease;
}

.token.split .row.squeeze {
  scale: calc(var(--per-row) / (var(--per-row) + var(--dot-size) * (1 + 2 * var(--dot-gap)) - 1)) 1;
}

.token span {
  transition: color 0.5s ease;
}

.token:not(.split) span {
  color: var(--accent-pale);
}

.token .dot {
  line-height: 0;
  transition:
    color 0.5s ease,
    margin 0.5s ease,
    font-size 0.5s ease;
}

.token.split .dot {
  margin: 0 calc(var(--dot-gap) * 1ch);
  font-size: calc(var(--dot-size) * 1em);
  color: var(--text);
  font-weight: 700;
}

.jwt-header {
  color: var(--jwt-header);
}

.jwt-payload {
  color: var(--jwt-payload);
}

.jwt-signature {
  color: var(--jwt-signature);
}

.token .jwt-payload.tampered {
  color: var(--danger);
  background: rgba(255, 92, 122, 0.14);
}

.panels {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 48px;
}

.part {
  margin-bottom: 14px;
  font-family: var(--font-mono);
  font-size: 22px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
}

.header .part {
  color: var(--jwt-header);
}

.payload .part {
  color: var(--jwt-payload);
}

.signature .part {
  color: var(--jwt-signature);
}

pre,
.json {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 24px;
  line-height: 1.5;
  white-space: pre;
  color: var(--text);
}

.key {
  color: #c4c1cc;
}

.line {
  display: flex;
  align-items: center;
  gap: 24px;
}

.edited {
  color: var(--danger);
}

.grow {
  display: inline-block;
  vertical-align: bottom;
  overflow: hidden;
  white-space: pre;
  max-width: 0;
  transition: max-width 0.5s ease;
}

.grow.on {
  max-width: calc(var(--n) * 1ch);
}

.original {
  transition: color 0.5s ease;
}

.original.on {
  color: var(--text);
  font-weight: 700;
}

.note.fade.on {
  transition-delay: 0.5s;
}

.note {
  font-family: var(--font-body);
  font-size: 22px;
}

.plain {
  padding: 2px 14px;
  border-radius: 999px;
  background: var(--surface-2);
}

.formula {
  font-family: var(--font-mono);
  font-size: 24px;
  line-height: 1.8;
}

.arg {
  padding-left: 1.2em;
}

.formula :deep(.role-chip),
.verdict :deep(.role-chip) {
  font-family: var(--font-body);
  font-size: 22px;
}

.verdicts {
  display: grid;
  margin-top: 24px;
}

.verdict {
  grid-area: 1 / 1;
  justify-self: start;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 10px 20px;
  border-radius: 999px;
  border: 2px solid;
  font-family: var(--font-mono);
  font-size: 24px;
}

.tint,
.kid {
  border-radius: 4px;
  box-shadow: 0 0 0 4px var(--highlight);
  background: var(--highlight);
  transition:
    color 0.5s ease 0.5s,
    background-color 0.5s ease 0.5s,
    box-shadow 0.5s ease 0.5s;
}

.tint.as {
  --highlight: rgba(255, 143, 171, 0.2);
  color: var(--role-as);
}

.tint.user {
  --highlight: rgba(255, 209, 102, 0.2);
  color: var(--role-user);
}

.tint.api {
  --highlight: rgba(126, 224, 255, 0.2);
  color: var(--role-api);
}

.tint.client {
  --highlight: rgba(169, 115, 255, 0.25);
  color: var(--accent-pale);
}

.kid {
  --highlight: rgba(255, 184, 107, 0.22);
  color: var(--jwt-signature);
}

.verdict.ok {
  color: var(--back);
}

.verdict.no {
  color: var(--danger);
}

.fade {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.fade.on {
  opacity: 1;
}
</style>
