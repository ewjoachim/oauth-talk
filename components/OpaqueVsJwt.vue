<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
const { $clicks } = useSlideContext();
</script>

<template>
  <div class="opaque-vs-jwt">
    <section v-for="kind in ['opaque', 'jwt']" :key="kind" :class="[kind, { side: $clicks >= 3 }]">
      <div class="token">
        <span class="stripe"><span>
          <template v-if="kind === 'opaque'">&lt;random string&gt;</template>
          <template v-else><span class="jwt-payload">&lt;data&gt;</span> + <span class="jwt-signature">&lt;signature&gt;</span></template>
        </span></span>
        <span class="name">ACCESS TOKEN</span>
      </div>
      <div class="link bearer" />
      <RoleChip role="api" class="party">VisitStats API</RoleChip>
      <div v-if="kind === 'opaque'" class="exchange fade" :class="{ on: $clicks >= 1 }">
        <span class="label">POST /introspect</span>
        <div class="arrows"><div class="link down" /><div class="link up" /></div>
        <pre>{ "active": true,
  "sub": "bob",
  "scope": "visits:read" }</pre>
      </div>
      <div v-else class="exchange fade" :class="{ on: $clicks >= 4 }">
        <span class="label">🔑 public key<br />fetched once</span>
        <div class="arrows"><div class="link up dashed" /></div>
        <pre>{ "sub": "bob",
  "scope": "visits:read",
  "exp": 1796115600 }</pre>
      </div>
      <RoleChip role="as" class="party">VisitStats authorization server</RoleChip>
      <div class="traits fade" :class="{ on: $clicks >= (kind === 'opaque' ? 2 : 5) }">
        <template v-if="kind === 'opaque'">
          <span class="trait cost">a call per check</span>
          <span class="trait gain">revoked: instantly</span>
        </template>
        <template v-else>
          <span class="trait gain">no call</span>
          <span class="trait cost">valid until exp</span>
        </template>
      </div>
    </section>
  </div>
</template>

<style scoped>
.opaque-vs-jwt {
  position: absolute;
  inset: 240px 120px 60px;
  display: grid;
  grid-template-columns: 1fr 1fr;
}

section {
  display: grid;
  grid-template-rows: auto 70px auto 240px auto auto;
  justify-items: center;
  align-content: start;
}

section + section {
  border-left: 2px dashed var(--border);
}

.opaque {
  translate: 50% 0;
  transition: translate 0.7s ease;
}

.opaque.side {
  translate: 0 0;
}

.jwt {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.jwt.side {
  opacity: 1;
  transition: opacity 0.5s ease 0.7s;
}

.token {
  position: relative;
  box-sizing: border-box;
  width: 400px;
  height: 170px;
  padding: 0 28px 20px;
  border-radius: 18px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  background: linear-gradient(135deg, #7d4ad6, #4b2c8f);
  box-shadow: 0 24px 50px -24px rgba(169, 115, 255, 0.7);
  color: #fff;
}

.stripe {
  position: absolute;
  top: 24px;
  left: 0;
  right: 0;
  height: 52px;
  padding: 0 28px;
  display: flex;
  align-items: center;
  background: #15111f;
  font-family: var(--font-mono);
  font-size: 24px;
  color: #c4c1cc;
}

.name {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 26px;
  letter-spacing: 0.04em;
}

.jwt-payload {
  color: var(--jwt-payload);
}

.jwt-signature {
  color: var(--jwt-signature);
}

.party {
  font-size: 30px;
  font-weight: 600;
  padding: 14px 26px 14px 20px;
}

.link {
  position: relative;
  width: 0;
  height: 100%;
  border-left: 4px solid var(--back);
}

.link.bearer {
  border-color: var(--muted);
}

.link::after {
  content: "";
  position: absolute;
  left: -12px;
  border: 10px solid transparent;
}

.link.bearer::after,
.link.down::after {
  bottom: -2px;
  border-top: 14px solid currentColor;
  border-bottom: none;
}

.link.up::after {
  top: -2px;
  border-bottom: 14px solid currentColor;
  border-top: none;
}

.link.bearer {
  color: var(--muted);
}

.link.down,
.link.up {
  color: var(--back);
}

.link.dashed {
  border-left-style: dashed;
  color: var(--muted);
  border-color: var(--muted);
}

.exchange {
  justify-self: stretch;
  height: 100%;
  display: grid;
  grid-template-columns: 300px auto 1fr;
  align-items: center;
  column-gap: 24px;
}

.exchange .label {
  justify-self: end;
}

.exchange pre {
  justify-self: start;
}

.arrows {
  display: flex;
  gap: 56px;
  height: 100%;
}

.label,
pre {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 24px;
  color: var(--text);
}

.label {
  white-space: nowrap;
  line-height: 1.4;
  padding: 8px 16px;
  border-radius: 10px;
  background: var(--surface-2);
}

pre {
  padding: 14px 20px;
  border-radius: 14px;
  background: var(--surface-2);
  border: 2px solid var(--border);
  line-height: 1.45;
}

.traits {
  margin-top: 48px;
  display: flex;
  gap: 20px;
}

.trait {
  padding: 8px 20px;
  border-radius: 999px;
  border: 2px solid;
  font-family: var(--font-mono);
  font-size: 24px;
}

.trait.gain {
  color: var(--back);
}

.trait.cost {
  color: var(--front);
}

.fade {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.fade.on {
  opacity: 1;
}
</style>
