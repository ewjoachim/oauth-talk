<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { API_URL, AS_URL } from "../data/openWorld";

const { $clicks } = useSlideContext();

const AUTHORIZE = `"authorization_endpoint": "${AS_URL}/authorize",`;
const TOKEN = `"token_endpoint": "${AS_URL}/token",`.padEnd(AUTHORIZE.length);
</script>

<template>
  <div class="prm">
    <div class="step">
      <span class="label"><RoleChip role="api">API</RoleChip></span>
      <div class="start"><span class="link-api">{{ API_URL }}</span></div>
    </div>

    <div class="step">
      <span class="label method">GET</span>
      <div>
        <div class="url"><span class="link-api">{{ API_URL }}</span><span class="rfc">no token</span></div>
        <pre class="fade" :class="{ on: $clicks >= 1 }"><span class="status">401 Unauthorized</span>
WWW-Authenticate: Bearer resource_metadata=
  "<span class="link-api">{{ API_URL.slice(0, -1) }}</span><span class="path">/.well-known/oauth-protected-resource</span>"</pre>
      </div>
    </div>

    <div class="step fade" :class="{ on: $clicks >= 2 }">
      <span class="label method">GET</span>
      <div>
        <div class="url"><span class="link-api">{{ API_URL.slice(0, -1) }}</span><span class="well-known">/.well-known/oauth-protected-resource</span><span class="rfc">RFC 9728</span></div>
        <pre>{ "resource": <span class="link-api">"{{ API_URL }}"</span>,
  "authorization_servers": [ <span class="link-as">"{{ AS_URL }}"</span> ],
  "scopes_supported": [ "read", "read_write" ] }</pre>
      </div>
    </div>

    <div class="step fade" :class="{ on: $clicks >= 3 }">
      <span class="label"><RoleChip role="as">issuer</RoleChip></span>
      <div class="start"><span class="link-as">{{ AS_URL }}</span></div>
    </div>

    <div class="step fade" :class="{ on: $clicks >= 3 }">
      <span class="label method">GET</span>
      <div>
        <div class="url"><span class="link-as">{{ AS_URL }}</span><span class="well-known">/.well-known/oauth-authorization-server</span><span class="rfc">RFC 8414</span></div>
        <pre>{ "issuer": <span class="link-as">"{{ AS_URL }}"</span>,
  {{ AUTHORIZE }} <span class="door-ref front"><span class="lane" /><span class="mini-door">authorization endpoint</span></span>
  {{ TOKEN }} <span class="door-ref back"><span class="lane" /><span class="mini-door">token endpoint</span></span>
  "code_challenge_methods_supported": [ "S256" ], … }</pre>
        <div class="url compare fade" :class="{ on: $clicks >= 4 }"><span class="link-as">{{ AS_URL }}</span><span class="well-known">/.well-known/openid-configuration</span><span class="rfc">OIDC discovery, same JSON</span></div>
      </div>
    </div>

  </div>
</template>

<style scoped>
.prm {
  position: absolute;
  inset: 240px 120px 40px;
  display: grid;
  align-content: start;
  gap: 12px;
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

.start {
  font-family: var(--font-mono);
  font-size: 34px;
}

.url {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  padding-top: 6px;
  font-family: var(--font-mono);
  font-size: 26px;
  color: var(--text);
  white-space: nowrap;
}

.rfc {
  margin-left: 24px;
  vertical-align: middle;
  padding: 2px 14px;
  border-radius: 999px;
  font-size: 20px;
}

.rfc {
  background: var(--surface-2);
  color: var(--accent-pale);
}

.status {
  font-weight: 700;
  color: var(--danger);
}

.path {
  color: var(--well-known);
}

.compare {
  margin: 12px 0 0;
}

.compare.fade.on {
  opacity: 0.8;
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

.link-api,
.link-as {
  border-radius: 4px;
}

.link-api {
  color: var(--role-api);
  background: rgba(126, 224, 255, 0.16);
  box-shadow: 0 0 0 4px rgba(126, 224, 255, 0.16);
}

.link-as {
  color: var(--role-as);
  background: rgba(255, 143, 171, 0.2);
  box-shadow: 0 0 0 4px rgba(255, 143, 171, 0.2);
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


.fade {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.fade.on {
  opacity: 1;
}
</style>
