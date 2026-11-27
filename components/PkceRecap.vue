<script setup lang="ts">
import { PKCE_CONCEPTS } from "../data/concepts";
</script>

<template>
  <ConceptTrack :items="PKCE_CONCEPTS" current="done" big class="recap">
    <template #default="{ concept }">
      <span v-if="concept.key === 'pkce'"><PkcePill /> binds the code to the client that asked for it</span>
      <span v-else-if="concept.key === 'verifier'"><TermPill color="var(--back)">verifier</TermPill> random, kept by the client until <span class="back">/token</span></span>
      <span v-else-if="concept.key === 'challenge'"><TermPill color="var(--info)">challenge</TermPill> its hash, sent to <span class="front">/authorize</span></span>
      <span v-else-if="concept.key === 'clients'"><TermPill color="var(--back)">confidential</TermPill> and <TermPill color="var(--accent-pale)">public</TermPill> clients</span>
    </template>
  </ConceptTrack>
</template>

<style scoped>
.recap.big {
  font-size: 34px;
  gap: 26px;
}

.front,
.back {
  text-decoration-line: underline;
  text-decoration-thickness: 3px;
  text-underline-offset: 8px;
}

.front {
  color: var(--front);
  text-decoration-style: dashed;
}

.back {
  color: var(--back);
  text-decoration-style: solid;
}
</style>
