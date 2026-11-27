<script setup lang="ts">
import { OAUTH21_CONCEPTS } from "../data/concepts";
</script>

<template>
  <ConceptTrack :items="OAUTH21_CONCEPTS" current="done" big class="recap">
    <template #default>
      <span><TermPill color="var(--accent-pale)">BCP</TermPill> Best Current Practices, folded into OAuth 2.1</span>
    </template>
  </ConceptTrack>
</template>

<style scoped>
.recap.big {
  font-size: 34px;
  gap: 26px;
}
</style>
