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
    </section>

    <section class="right">
      <div class="exchange fade" :class="{ on: $clicks >= 1 }">
        <pre><span class="method">POST</span> {{ AS_URL }}/register
<span class="noauth">no Authorization header</span>
{ "client_name": <span class="tint good">"Notebook"</span>,
  "redirect_uris": [ "https://<span class="tint good">notebook.example</span>/cb" ],
  "logo_uri": "https://<span class="tint good">notebook.example</span>/logo.png" }</pre>
        <div class="response"><span class="status ok">201</span><span class="mono">{ "client_id": "c_8f3k2q" }</span></div>
      </div>

      <div class="exchange fade" :class="{ on: $clicks >= 2 }">
        <pre><span class="method">POST</span> {{ AS_URL }}/register
<span class="noauth">no Authorization header</span>
{ "client_name": <span class="tint evil">"Botify Official"</span>,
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

.noauth {
  padding: 0 10px;
  border: 2px dashed var(--jwt-signature);
  border-radius: 8px;
  color: var(--jwt-signature);
  font-size: 20px;
}

.tint {
  border-radius: 4px;
}

.tint.good {
  color: var(--accent-pale);
  background: rgba(169, 115, 255, 0.25);
  box-shadow: 0 0 0 4px rgba(169, 115, 255, 0.25);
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
