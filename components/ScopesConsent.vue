<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { computed, onUnmounted, ref, watch } from "vue";

const { $clicks } = useSlideContext();

const pressing = ref<"connect" | "allow" | null>(null);
let release: ReturnType<typeof setTimeout> | undefined;

watch($clicks, (now, before) => {
  clearTimeout(release);
  pressing.value = now === before + 1 && now === 1 ? "connect" : now === before + 1 && now === 5 ? "allow" : null;
  if (pressing.value) release = setTimeout(() => (pressing.value = null), 1150);
});
onUnmounted(() => clearTimeout(release));

const page = computed(() => {
  if (pressing.value === "connect") return "before";
  if (pressing.value === "allow") return "consent";
  return $clicks.value === 0 ? "before" : $clicks.value >= 5 ? "after" : "consent";
});
const url = computed(() =>
  page.value === "consent" ? "visitstats.example/authorize?…&scope=visits:read" : "app.botify.com/integrations/visitstats",
);

const BOB_CAN = ["visits:read", "visits:write", "billing", "users:admin"];

const ELSEWHERE = [
  { api: "GitHub", scope: "repo" },
  { api: "Slack", scope: "channels:read" },
  { api: "Google", scope: "https://www.googleapis.com/auth/drive.readonly" },
];
</script>

<template>
  <div class="scopes">
    <div class="kicker">Consent</div>
    <h2>The two websites Bob visits</h2>

    <BobFigure class="bob" :class="{ away: $clicks === 3 || $clicks === 4 }" />

    <div class="stage">
      <div class="screen" :class="{ centered: $clicks < 3 || $clicks >= 5 }">
        <BrowserWindow :url="url" highlight="scope=visits:read">
          <div class="pages">
            <Transition name="page">
              <div v-if="page === 'consent'" key="consent" class="consent-page">
                <ConsentScreen provider="VisitStats" client="Botify" :cursor="pressing === 'allow'" :permissions="[{ label: 'Read your visit statistics' }]">
                  <template #after-permission>
                    <code class="scope reveal" :class="{ on: $clicks >= 2 }">scope=visits:read</code>
                  </template>
                </ConsentScreen>
              </div>
              <div v-else :key="page" class="botify-page">
                <BotifyIntegration :connected="page === 'after'" :cursor="pressing === 'connect'" />
              </div>
            </Transition>
          </div>
        </BrowserWindow>
      </div>

      <div class="side">
        <div class="subset reveal" :class="{ on: $clicks >= 3 && $clicks < 5 }">
          <div class="group">
            <div class="group-label"><RoleChip role="user">Bob</RoleChip> can</div>
            <div class="perms">
              <code v-for="perm in BOB_CAN" :key="perm" class="perm">{{ perm }}</code>
            </div>
          </div>
          <div class="group">
            <div class="group-label"><span class="token-chip">token</span> may access</div>
            <div class="perms">
              <code v-for="perm in BOB_CAN" :key="perm" class="perm" :class="{ off: perm !== 'visits:read' }">{{ perm }}</code>
            </div>
          </div>
        </div>

        <div class="elsewhere reveal" :class="{ on: $clicks === 4 }">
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

.bob {
  position: absolute;
  left: 160px;
  top: 420px;
  width: 280px;
  transition: opacity 0.5s ease;
}

.bob.away {
  opacity: 0;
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
  padding: 0;
}

.pages {
  display: grid;
}

.pages > * {
  grid-area: 1 / 1;
}

.consent-page {
  padding: 32px;
  background: #f3f1fb;
}

.botify-page {
  padding: 44px 52px 48px;
}

.page-enter-active,
.page-leave-active {
  transition: opacity 0.3s ease;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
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
  gap: 30px;
  font-size: 26px;
}

.group-label {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
  color: var(--muted);
}

.perms {
  display: flex;
  flex-wrap: nowrap;
  gap: 10px;
}

.perm {
  padding: 6px 12px;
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
  padding: 2px 14px;
  border-radius: 8px;
  background: #6a3fc4;
  color: #fff;
  font-family: var(--font-mono);
  font-size: 24px;
}

.elsewhere {
  display: grid;
  gap: 16px;
}

.other {
  display: grid;
  grid-template-columns: 100px 1fr;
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
  font-size: 20px;
  color: var(--accent-pale);
  white-space: nowrap;
}
</style>
