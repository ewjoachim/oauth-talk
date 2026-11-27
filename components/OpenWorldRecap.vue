<script setup lang="ts">
import { OPEN_WORLD_CONCEPTS } from "../data/concepts";
</script>

<template>
  <ConceptTrack :items="OPEN_WORLD_CONCEPTS" current="done" big class="recap">
    <template #default="{ concept }">
      <span v-if="concept.key === 'prm'"><TermPill color="var(--role-api)">PRM</TermPill> the <RoleChip role="api">API</RoleChip> points to its <RoleChip role="as">AS</RoleChip></span>
      <span v-else-if="concept.key === 'dcr'"><TermPill color="var(--role-client)">DCR</TermPill> the <RoleChip role="client">client</RoleChip> registers itself</span>
      <span v-else-if="concept.key === 'cimd'"><TermPill color="var(--role-client)">CIMD</TermPill> the client_id is a URL</span>
    </template>
  </ConceptTrack>
</template>

<style scoped>
.recap.big {
  font-size: 34px;
  gap: 26px;
}
</style>
