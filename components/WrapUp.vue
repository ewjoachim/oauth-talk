<script setup lang="ts">
import { useIsSlideActive, useSlideContext } from "@slidev/client";
import { computed } from "vue";
import { useTalkTimer } from "../composables/talkTimer";
import { TIMELINE } from "../data/timeline";

const active = useIsSlideActive();
const { $clicks } = useSlideContext();
const { remaining } = useTalkTimer();
const LATE_START = 120;

const title = computed(() => {
  if ($clicks.value < 1) return "Wrapping up";
  const left = remaining.value === undefined ? 0 : Math.floor(remaining.value + LATE_START);
  if (left <= 0) return "Happy to take questions… later!";
  const [minutes, seconds] = [Math.floor(left / 60), left % 60];
  return minutes ? `${minutes} min ${String(seconds).padStart(2, "0")} s for questions!` : `${seconds} s for questions!`;
});
</script>

<template>
  <SlideTitle kicker="Thank you! · RFC 1925 · 1996" :title="title" class="countdown" />
  <div class="sections">
    <div class="section">
      <span class="name">OAuth concepts</span>
      <span class="pills">
        <RoleChip role="user">User</RoleChip>
        <RoleChip role="client">Client</RoleChip>
        <RoleChip role="as">Authorization Server</RoleChip>
        <RoleChip role="api">Resource Server</RoleChip>
        <TermPill color="var(--c-client-id)">client_id</TermPill>
        <TermPill color="var(--c-secret)">client_secret</TermPill>
        <TermPill color="var(--c-redirect)">redirect_uri</TermPill>
        <TermPill color="var(--c-scope)">scope</TermPill>
        <TermPill color="var(--front)" dashed>front channel</TermPill>
        <span class="front">/authorize</span>
        <TermPill color="var(--back)">back channel</TermPill>
        <span class="back">/token</span>
        <TermPill color="var(--c-access)">access token</TermPill>
        <TermPill color="var(--c-refresh)">refresh token</TermPill>
        <TermPill color="var(--c-code)">authorization_code</TermPill>
      </span>
    </div>
    <div class="section">
      <span class="name">PKCE</span>
      <span class="pills">
        <PkcePill />
        <TermPill color="var(--c-verifier)">verifier</TermPill>
        <TermPill color="var(--c-challenge)">challenge</TermPill>
        <TermPill color="var(--c-confidential)">confidential</TermPill>
        <TermPill color="var(--c-public)">public</TermPill>
      </span>
    </div>
    <div class="section">
      <span class="name">JWT</span>
      <span class="pills">
        <TermPill color="var(--c-jwt)">JWT</TermPill>
        <TermPill color="var(--c-hs256)">HS256</TermPill>
        <TermPill color="var(--c-rs256)">RS256</TermPill>
        <TermPill color="var(--c-jwks)">JWKS</TermPill>
      </span>
    </div>
    <div class="section">
      <span class="name">OpenID Connect</span>
      <span class="pills">
        <span class="well-known">/.well-known</span>
        <TermPill color="var(--c-id-token)">id_token</TermPill>
        <span class="back">/userinfo</span>
        <TermPill color="var(--c-workload)">workload identity</TermPill>
      </span>
    </div>
    <div class="section">
      <span class="name">OAuth 2.1</span>
      <span class="pills"><TermPill color="var(--c-bcp)">BCP</TermPill></span>
    </div>
    <div class="section">
      <span class="name">New features</span>
      <span class="pills">
        <TermPill color="var(--c-prm)">PRM</TermPill>
        <TermPill color="var(--c-dcr)">DCR</TermPill>
        <TermPill color="var(--c-cimd)">CIMD</TermPill>
      </span>
    </div>
  </div>
  <div class="timeline-dock">
    <SpecTimeline :lit="TIMELINE.map((_, i) => i)" :reveal="active" />
  </div>
</template>

<style scoped>
.sections {
  position: absolute;
  top: 260px;
  left: 120px;
  right: 120px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 18px 30px;
  font-family: var(--font-mono);
  font-size: 24px;
}

.section {
  display: contents;
}

.name {
  padding-top: 4px;
  text-align: right;
  color: var(--muted);
}

.pills {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px 16px;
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

.well-known {
  margin-left: 0;
}

.countdown :deep(h2) {
  font-variant-numeric: tabular-nums;
}

.timeline-dock {
  position: absolute;
  left: 120px;
  right: 120px;
  bottom: 110px;
}
</style>
