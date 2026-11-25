<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { JWT } from "../data/jwt";

const { $clicks } = useSlideContext();

const ISSUER = JWT.idToken.payload.iss;
const KID = JWT.idToken.header.kid;
const AUTHORIZE = `"authorization_endpoint": "${ISSUER}/authorize",`;
const TOKEN = `"token_endpoint": "${ISSUER}/token",`.padEnd(AUTHORIZE.length);
</script>

<template>
  <div class="discovery">
    <div class="step">
      <span class="label"><RoleChip role="as">issuer</RoleChip></span>
      <div class="issuer"><span class="link-issuer">{{ ISSUER }}</span></div>
    </div>

    <div class="step fade" :class="{ on: $clicks >= 1 }">
      <span class="label method">GET</span>
      <div>
        <div class="url"><span class="link-issuer">{{ ISSUER }}</span><span class="well-known">/.well-known/openid-configuration</span></div>
        <pre>{ "issuer": <span class="link-issuer">"{{ ISSUER }}"</span>,
  {{ AUTHORIZE }} <span class="door-ref front"><span class="lane" /><span class="mini-door">authorization endpoint</span></span>
  {{ TOKEN }} <span class="door-ref back"><span class="lane" /><span class="mini-door">token endpoint</span></span>
  "userinfo_endpoint": "{{ ISSUER }}/userinfo",
  "jwks_uri": <span class="link-jwks">"{{ ISSUER }}/.well-known/jwks.json"</span>, … }</pre>
      </div>
    </div>

    <div class="step fade" :class="{ on: $clicks >= 2 }">
      <span class="label method">GET</span>
      <div>
        <div class="url"><span class="link-jwks">{{ ISSUER }}/.well-known/jwks.json</span></div>
        <pre>{ "keys": [ { "kid": <span class="link-kid">"{{ KID }}"</span>, "kty": "RSA", "n": "{{ JWT.jwks.keys[0].n.slice(0, 8) }}…" }, … ] }</pre>
      </div>
    </div>

    <div class="step fade" :class="{ on: $clicks >= 3 }">
      <span class="label">ID token</span>
      <div class="verified">
        <pre>{ "alg": "RS256", "kid": <span class="link-kid">"{{ KID }}"</span> }</pre>
        <span class="ok">✓ signed by <RoleChip role="as">VisitStats</RoleChip></span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.discovery {
  position: absolute;
  inset: 250px 120px 50px;
  display: grid;
  align-content: start;
  gap: 30px;
}

.step {
  display: grid;
  grid-template-columns: 200px 1fr;
  align-items: start;
  gap: 30px;
}

.label {
  padding-top: 6px;
  font-family: var(--font-mono);
  font-size: 26px;
  color: var(--muted);
}

.label :deep(.role-chip) {
  font-family: var(--font-body);
  font-size: 26px;
  font-weight: 600;
}

.method {
  font-weight: 700;
  color: var(--text);
}

.issuer {
  font-family: var(--font-mono);
  font-size: 34px;
}

.url {
  margin-bottom: 10px;
  padding-top: 6px;
  font-family: var(--font-mono);
  font-size: 26px;
  color: var(--text);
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

.link-issuer,
.link-jwks,
.link-kid {
  border-radius: 4px;
}

.link-issuer {
  color: var(--role-as);
  background: rgba(255, 143, 171, 0.2);
  box-shadow: 0 0 0 4px rgba(255, 143, 171, 0.2);
}

.link-jwks {
  color: var(--accent-pale);
  background: rgba(169, 115, 255, 0.25);
  box-shadow: 0 0 0 4px rgba(169, 115, 255, 0.25);
}

.link-kid {
  color: var(--jwt-signature);
  background: rgba(255, 184, 107, 0.22);
  box-shadow: 0 0 0 4px rgba(255, 184, 107, 0.22);
}

.door-ref {
  display: inline-flex;
  align-items: center;
  margin-left: 4px;
  vertical-align: middle;
}

.lane {
  position: relative;
  width: 50px;
  margin-right: 14px;
  border-top: 3px dashed var(--front);
}

.lane::after {
  content: "";
  position: absolute;
  right: -12px;
  top: -9px;
  border: 7.5px solid transparent;
  border-left: 12px solid var(--front);
  border-right: none;
}

.back .lane {
  border-top-style: solid;
  border-top-color: var(--back);
}

.back .lane::after {
  border-left-color: var(--back);
}

.mini-door {
  padding: 0 14px;
  border: 2px solid var(--accent-soft);
  border-radius: 10px;
  background: var(--bg);
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 20px;
  line-height: 30px;
}

.verified {
  display: flex;
  align-items: center;
  gap: 30px;
}

.ok {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 10px 22px;
  border-radius: 999px;
  border: 2px solid var(--back);
  font-family: var(--font-mono);
  font-size: 24px;
  color: var(--back);
}

.ok :deep(.role-chip) {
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
