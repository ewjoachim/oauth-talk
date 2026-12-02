<template>
  <ConceptTrack set="oauth21" current="done" big class="recap">
    <template #default="{ concept }">
      <span v-if="concept.key === 'bcp'"><TermPill color="var(--c-bcp)">BCP</TermPill> Best Current Practices</span>
      <span v-else-if="concept.key === 'prm'"><TermPill color="var(--c-prm)">PRM</TermPill> the <RoleChip role="api">API</RoleChip> points to its <RoleChip role="as">Authorization Server</RoleChip></span>
      <span v-else-if="concept.key === 'dcr'"><TermPill color="var(--c-dcr)">DCR</TermPill> the <RoleChip role="client">client</RoleChip> registers itself</span>
      <span v-else-if="concept.key === 'cimd'"><TermPill color="var(--c-cimd)">CIMD</TermPill> the <TermPill color="var(--c-client-id)">client_id</TermPill> is a URL</span>
    </template>
  </ConceptTrack>
</template>

<style scoped>
.recap.big {
  font-size: 34px;
  gap: 26px;
}
</style>
