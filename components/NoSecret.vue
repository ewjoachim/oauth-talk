<script setup lang="ts">
import { useSlideContext } from "@slidev/client";

const { $clicks } = useSlideContext();

const PUBLIC = ["Mobile app", "Desktop app", "CLI"];
</script>

<template>
  <div class="no-secret">
    <section class="request">
      <div class="who">
        <RoleChip role="client">Botify</RoleChip>
        <TermPill color="var(--back)">confidential</TermPill>
      </div>
      <pre><span class="method">POST</span> /token
grant_type=authorization_code
&amp;code=<span class="code">SplxlOBeZQQY…</span>
&amp;code_verifier=<span class="verifier">dBjftJeZ4CVP…</span>  <PkcePill class="small" />
&amp;client_id=<span class="client">botify</span>
<span class="secret" :class="{ gone: $clicks >= 1 }">&amp;client_secret=<span class="client">s3cr3t-••••</span></span></pre>
    </section>

    <section class="public fade" :class="{ on: $clicks >= 2 }">
      <div v-for="name in PUBLIC" :key="name" class="card">
        <RoleChip role="client">{{ name }}</RoleChip>
        <TermPill color="var(--accent-pale)">public</TermPill>
        <PkcePill />
      </div>
    </section>
  </div>
</template>

<style scoped>
.no-secret {
  position: absolute;
  inset: 260px 120px 160px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 100px;
  align-items: start;
  align-content: center;
}

.request {
  display: grid;
  gap: 22px;
  justify-items: start;
}

.who {
  display: flex;
  align-items: center;
  gap: 18px;
  font-size: 36px;
  font-weight: 600;
}

.who :deep(.term-pill) {
  font-size: 28px;
}

pre {
  margin: 0;
  padding: 24px 32px;
  border-radius: 18px;
  background: var(--surface-2);
  border: 2px solid var(--border);
  font-family: var(--font-mono);
  font-size: 32px;
  line-height: 1.6;
  color: var(--text);
}

pre :deep(.term-pill.small) {
  font-size: 24px;
  vertical-align: middle;
}

.method {
  font-weight: 700;
}

.code {
  color: var(--front);
}

.verifier {
  color: var(--back);
}

.client {
  color: var(--role-client);
}

.secret {
  text-decoration-line: line-through;
  text-decoration-color: transparent;
  text-decoration-thickness: 3px;
  transition:
    text-decoration-color 0.4s ease,
    opacity 0.5s ease 0.5s;
}

.secret.gone {
  text-decoration-color: var(--danger);
  opacity: 0.3;
}

.public {
  display: grid;
  gap: 30px;
  padding-top: 90px;
}

.card {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 26px 32px;
  border: 2px solid var(--border);
  border-radius: 20px;
  background: var(--surface);
  font-size: 36px;
  font-weight: 600;
}

.card :deep(.role-chip) {
  margin-right: auto;
}

.card :deep(.term-pill) {
  font-size: 28px;
}

.fade {
  opacity: 0;
  transition: opacity 0.5s ease;
}

.fade.on {
  opacity: 1;
}
</style>
