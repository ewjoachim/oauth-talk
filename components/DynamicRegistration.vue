<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { AS_URL } from "../data/openWorld";

const { $clicks } = useSlideContext();
</script>

<template>
  <div class="dcr">
    <section class="left">
      <RegistrationGrid :mode="$clicks >= 1 ? 'ids' : 'forms'" :installs="$clicks >= 3" />
      <div class="caption">
        <span class="swap" :class="{ on: $clicks === 0 }">N tools × M APIs = N×M forms, by hand</span>
        <span class="swap" :class="{ on: $clicks >= 1 && $clicks < 3 }">one random <span class="mono">client_id</span> per pair</span>
        <span class="swap bad" :class="{ on: $clicks >= 3 }">+1 client per install, never cleaned up</span>
      </div>
      <div class="endpoint fade" :class="{ on: $clicks >= 1 }">
        <span class="lane" />
        <div class="door">
          <span class="door-name">registration endpoint</span>
          <span class="door-path">/register</span>
        </div>
        <span class="since"><RoleChip role="as" class="owner">Botify</RoleChip><span>RFC 7591</span></span>
      </div>
    </section>

    <section class="right">
      <div class="exchange fade" :class="{ on: $clicks >= 1 }">
        <pre><span class="method">POST</span> <span class="tint as">{{ AS_URL }}</span><span class="tint path">/register</span>
{ "client_name": <span class="tint good">"Notebook"</span>,
  "redirect_uris": [ "https://<span class="tint good">notebook.example</span>/cb" ],
  "logo_uri": "https://<span class="tint good">notebook.example</span>/logo.png" }</pre>
        <div class="response"><span class="status ok">201</span><span class="mono">{ "client_id": "c_8f3k2q" }</span></div>
      </div>

      <div class="exchange fade" :class="{ on: $clicks >= 2 }">
        <pre><span class="method">POST</span> <span class="tint as">{{ AS_URL }}</span><span class="tint path">/register</span>
{ "client_name": <span class="tint fake">"Botify Official"</span>,
  "redirect_uris": [ "https://<span class="tint evil">evil.example</span>/cb" ],
  "logo_uri": "https://<span class="tint evil">evil.example</span>/botify.png" }</pre>
        <div class="response"><span class="status ok">201</span><span class="mono">{ "client_id": "c_m4l1c3" }</span><span class="note bad">accepted, like any other</span></div>
      </div>
    </section>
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

.caption {
  display: grid;
  font-size: 26px;
  color: var(--accent-soft);
}

.swap {
  grid-area: 1 / 1;
  opacity: 0;
  transition: opacity 0.4s ease;
}

.swap.on {
  opacity: 1;
}

.endpoint {
  margin-top: 30px;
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

.right {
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

.tint.fake {
  color: var(--jwt-signature);
  font-weight: 700;
  background: rgba(255, 184, 107, 0.2);
  box-shadow: 0 0 0 4px rgba(255, 184, 107, 0.2);
}

.tint.evil {
  color: var(--danger);
  font-weight: 700;
  background: rgba(255, 92, 122, 0.18);
  box-shadow: 0 0 0 4px rgba(255, 92, 122, 0.18);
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
