<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { JWT } from "../data/jwt";

const { $clicks } = useSlideContext();

const ID = JWT.idToken.payload;
const NOTES: Record<string, string> = {
  aud: "■ Botify",
  auth_time: "07:59, a minute before",
  amr: "password + 2FA",
};
const TINTS: Record<string, string> = { iss: "tint issuer", aud: "tint client" };
const show = (value: unknown) => JSON.stringify(value);
const SCOPES = ["visits:read", "visits:write", "billing", "users:admin"];
</script>

<template>
  <div class="login">
    <section class="left">
      <pre><span class="method">GET</span> /authorize?…&amp;scope=<span class="id">openid</span> <span class="scope">visits:read</span>&amp;…</pre>
      <pre><span class="method">200 OK</span>
{ "access_token": <span class="access">"eyJhbGciOiJSUzI1NiIs…"</span>,
  "refresh_token": <span class="refresh">"8xLqT0vNw…"</span>,
  "token_type": "Bearer", "expires_in": 3600<span class="tail"><span class="fade" :class="{ on: $clicks >= 1 }">,</span><span class="old-brace" :class="{ gone: $clicks >= 1 }"> }</span></span><template v-if="$clicks >= 1">
<span class="arrived">  "id_token": <span class="id">"{{ JWT.idToken.segments.header.slice(0, 18) }}…"</span> }</span></template></pre>

      <div class="decoded fade" :class="{ on: $clicks >= 3 }">
        <div class="part">id_token payload</div>
        <pre>{
<template v-for="(value, key, i) in ID" :key="key">  <span class="key">"{{ key }}"</span>: <span :class="TINTS[key]">{{ show(value) }}</span>{{ i < Object.keys(ID).length - 1 ? "," : "" }}<span v-if="NOTES[key]" class="note">  {{ NOTES[key] }}</span>
</template>}</pre>
      </div>
    </section>

    <section class="right">
      <div class="recall fade" :class="{ on: $clicks === 0 }">
        <div class="recall-label">scopes</div>
        <div class="perms">
          <code v-for="perm in SCOPES" :key="perm" class="perm">{{ perm }}</code>
          <code class="perm openid">openid</code>
        </div>
      </div>
      <div class="route fade" :class="{ on: $clicks >= 2 }">
        <span class="token access">access_token</span>
        <span class="arrow">→</span>
        <RoleChip role="api">VisitStats API</RoleChip>
        <span class="aud">aud: {{ JWT.payload.aud.replace("https://", "") }}</span>
      </div>
      <div class="route fade" :class="{ on: $clicks >= 2 }">
        <span class="token id">id_token</span>
        <span class="arrow">→</span>
        <RoleChip role="client">Botify</RoleChip>
        <span class="aud">aud: {{ ID.aud }}</span>
      </div>
      <div class="route wrong fade" :class="{ on: $clicks >= 2 }">
        <span class="token id">id_token</span>
        <span class="arrow">→</span>
        <RoleChip role="api">VisitStats API</RoleChip>
        <span class="aud">✕ aud: {{ ID.aud }}</span>
      </div>

      <div class="userinfo fade" :class="{ on: $clicks >= 4 }">
        <div class="replaced"><s>/me</s> <s>/user</s> <s>verify_credentials</s></div>
        <pre><span class="method">GET</span> {{ ID.iss }}/userinfo
→ { "sub": "bob", "email": "bob@acme.com", "name": "Bob" }</pre>
      </div>
    </section>
  </div>
</template>

<style scoped>
.login {
  position: absolute;
  inset: 250px 120px 50px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 70px;
  align-items: start;
}

section {
  display: grid;
  gap: 30px;
  align-content: start;
}

.right {
  position: relative;
}

.recall {
  position: absolute;
  top: 0;
  left: 0;
}

.recall-label {
  margin-bottom: 14px;
  font-family: var(--font-mono);
  font-size: 22px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--accent-soft);
}

.perms {
  display: flex;
  gap: 10px;
}

.perm {
  padding: 6px 12px;
  border-radius: 8px;
  border: 2px solid var(--accent);
  background: rgba(169, 115, 255, 0.12);
  color: var(--accent-pale);
  font-family: var(--font-mono);
  font-size: 22px;
}

.perm.openid {
  border-color: var(--role-user);
  background: rgba(255, 209, 102, 0.12);
  color: var(--role-user);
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

.method {
  font-weight: 700;
}

.access {
  color: var(--c-access);
}

.id {
  color: var(--c-id-token);
}

.refresh {
  color: var(--c-refresh);
}

.scope {
  color: var(--c-scope);
}

.part {
  margin-bottom: 10px;
  font-family: var(--font-mono);
  font-size: 22px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--role-user);
}

.key {
  color: var(--muted);
}

.note {
  font-family: var(--font-body);
  color: var(--accent-soft);
}

.tint {
  border-radius: 4px;
  background: var(--highlight);
  box-shadow: 0 0 0 4px var(--highlight);
}

.tint.issuer {
  --highlight: rgba(255, 143, 171, 0.2);
  color: var(--role-as);
}

.tint.client {
  --highlight: rgba(169, 115, 255, 0.25);
  color: var(--accent-pale);
}

.route {
  display: grid;
  grid-template-columns: 200px 30px 290px auto;
  align-items: center;
  justify-items: start;
  gap: 18px;
  white-space: nowrap;
  font-size: 26px;
  font-weight: 600;
}

.token {
  padding: 6px 16px;
  border-radius: 999px;
  border: 2px solid;
  font-family: var(--font-mono);
  font-size: 24px;
  font-weight: 400;
}

.arrow {
  color: var(--muted);
}

.aud {
  font-family: var(--font-mono);
  font-size: 22px;
  font-weight: 400;
  color: var(--muted);
}

.route.wrong .aud {
  color: var(--danger);
  font-weight: 700;
}

.userinfo {
  margin-top: 20px;
  display: grid;
  gap: 10px;
}

.replaced {
  display: flex;
  gap: 20px;
  font-family: var(--font-mono);
  font-size: 22px;
  color: var(--muted);
}

.tail {
  position: relative;
}

.old-brace {
  position: absolute;
  left: 0;
  transition: opacity 0.5s ease;
}

.old-brace.gone {
  opacity: 0;
}

.arrived {
  animation: arrive 0.5s ease both;
}

@keyframes arrive {
  from {
    opacity: 0;
  }
}

.fade {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.fade.on {
  opacity: 1;
}
</style>
