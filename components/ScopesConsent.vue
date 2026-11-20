<script setup lang="ts">
import { useSlideContext } from "@slidev/client";

const { $clicks } = useSlideContext();

const BOB_CAN = ["visits:read", "visits:write", "billing", "users:admin"];

const ELSEWHERE = [
  { api: "GitHub", scope: "repo" },
  { api: "Slack", scope: "channels:read" },
  { api: "Google", scope: "https://www.googleapis.com/auth/drive.readonly" },
];
</script>

<template>
  <div class="scopes">
    <div class="kicker">Scopes and consent</div>
    <h2>Bob says yes to one thing</h2>

    <div class="stage">
      <div class="screen" :class="{ centered: $clicks < 2 }">
        <BrowserWindow url="visitstats.example/authorize?…&scope=visits:read">
          <ConsentScreen provider="VisitStats" client="Botify" :permissions="[{ label: 'Read your visit statistics' }]">
            <template #after-permission>
              <code class="scope reveal" :class="{ on: $clicks >= 1 }">scope=visits:read</code>
            </template>
          </ConsentScreen>
        </BrowserWindow>
      </div>

      <div class="side">
        <div class="subset reveal" :class="{ on: $clicks >= 2 }">
          <div class="who"><RoleChip role="user">Bob</RoleChip></div>
          <div class="perms">
            <code v-for="perm in BOB_CAN" :key="perm" class="perm">{{ perm }}</code>
          </div>
          <div class="who"><span class="token-chip">token</span></div>
          <div class="perms">
            <code v-for="perm in BOB_CAN" :key="perm" class="perm" :class="{ off: perm !== 'visits:read' }">{{ perm }}</code>
          </div>
        </div>

        <div class="elsewhere reveal" :class="{ on: $clicks >= 3 }">
          <div v-for="item in ELSEWHERE" :key="item.api" class="other">
            <span class="api">{{ item.api }}</span>
            <code>{{ item.scope }}</code>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.scopes {
  position: absolute;
  inset: 0;
  padding: 90px 120px;
  display: flex;
  flex-direction: column;
}

h2 {
  margin: 8px 0 48px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 68px;
  line-height: 1.05;
}

.stage {
  flex: 1;
  display: grid;
  grid-template-columns: 900px 1fr;
  gap: 70px;
  align-items: start;
}

.screen {
  transition: translate 0.8s cubic-bezier(0.65, 0, 0.35, 1);
}

.screen.centered {
  translate: 390px 0;
}

.screen :deep(.page) {
  padding: 32px;
  background: #f3f1fb;
}

.scope {
  display: inline-block;
  margin-top: 12px;
  padding: 4px 12px;
  border-radius: 8px;
  background: #1d1b2e;
  color: var(--role-as);
  font-family: var(--font-mono);
  font-size: 20px;
}

.side {
  display: flex;
  flex-direction: column;
  gap: 60px;
}

.subset {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: 22px 24px;
  font-size: 26px;
}

.perms {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.perm {
  padding: 6px 14px;
  border-radius: 8px;
  border: 2px solid var(--accent);
  background: rgba(169, 115, 255, 0.12);
  color: var(--accent-pale);
  font-family: var(--font-mono);
  font-size: 21px;
}

.perm.off {
  border-style: dashed;
  border-color: var(--border);
  background: none;
  color: var(--border);
}

.token-chip {
  display: inline-block;
  padding: 4px 16px;
  border-radius: 8px;
  background: #6a3fc4;
  color: #fff;
  font-weight: 600;
}

.elsewhere {
  display: grid;
  gap: 16px;
}

.other {
  display: grid;
  grid-template-columns: 110px 1fr;
  align-items: baseline;
  gap: 16px;
}

.api {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 26px;
}

.other code {
  padding: 0;
  background: none;
  font-family: var(--font-mono);
  font-size: 22px;
  color: var(--accent-pale);
  overflow-wrap: anywhere;
}
</style>
