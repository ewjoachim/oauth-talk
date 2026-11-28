<script setup lang="ts">
import { useSlideContext } from "@slidev/client";

const { $clicks } = useSlideContext();

const EXAMPLES = ["Mobile app", "Desktop app", "CLI", "MCP"];
</script>

<template>
  <div class="no-secret">
    <section class="side">
      <div class="who">
        <RoleChip role="client">Botify</RoleChip>
        <TermPill color="var(--c-confidential)">confidential</TermPill>
      </div>
      <div class="credentials">
        <TermPill class="key" color="var(--c-client-id)">client_id</TermPill>
        <span class="value">botify</span>
        <TermPill class="key" color="var(--c-secret)">client_secret</TermPill>
        <span class="value">s3cr3t-<span class="masked">••••••</span> <span class="tag back">back channel only</span></span>
        <TermPill class="key" color="var(--c-redirect)">redirect_uri</TermPill>
        <span class="value">https://app.botify.example/cb</span>
      </div>
    </section>

    <section class="side fade" :class="{ on: $clicks >= 1 }">
      <div class="who">
        <RoleChip role="client">Botify CLI</RoleChip>
        <TermPill color="var(--c-public)">public</TermPill>
      </div>
      <div class="credentials">
        <TermPill class="key" color="var(--c-client-id)">client_id</TermPill>
        <span class="value">botify-cli</span>
        <TermPill class="key gone" color="var(--c-secret)">client_secret</TermPill>
        <span class="value"><span class="gone">none</span> <PkcePill class="tag" /></span>
        <TermPill class="key" color="var(--c-redirect)">redirect_uri</TermPill>
        <span class="value">http://127.0.0.1/cb</span>
      </div>
      <div class="examples fade" :class="{ on: $clicks >= 2 }">
        <RoleChip v-for="name in EXAMPLES" :key="name" role="client">{{ name }}</RoleChip>
      </div>
    </section>
  </div>
</template>

<style scoped>
.no-secret {
  position: absolute;
  inset: 270px 120px 120px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 60px;
  align-items: start;
}

.side {
  display: grid;
  gap: 24px;
  justify-items: start;
}

.who {
  display: flex;
  align-items: center;
  gap: 18px;
  font-size: 34px;
  font-weight: 600;
}

.who :deep(.term-pill) {
  font-size: 26px;
}

.credentials {
  justify-self: stretch;
  padding: 30px 36px;
  border-radius: 22px;
  border: 2px solid var(--border);
  background: var(--surface);
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  justify-items: start;
  gap: 24px 24px;
  font-family: var(--font-mono);
  font-size: 26px;
}


.key {
  justify-self: end;
}

.value {
  color: var(--text);
  white-space: nowrap;
}

.masked {
  letter-spacing: 0.1em;
  color: var(--muted);
}

.gone {
  text-decoration: line-through;
  text-decoration-color: var(--danger);
  text-decoration-thickness: 3px;
  opacity: 0.45;
}

.tag {
  padding: 4px 14px;
  border-radius: 999px;
  font-family: var(--font-body);
  font-size: 20px;
  font-weight: 600;
  white-space: nowrap;
}

.tag.back {
  background: rgba(153, 235, 71, 0.15);
  color: var(--back);
}

.credentials :deep(.term-pill.tag) {
  font-family: var(--font-body);
  font-size: 20px;
}

.examples {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 16px;
  font-size: 30px;
  font-weight: 600;
}

.fade {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.fade.on {
  opacity: 1;
}
</style>
