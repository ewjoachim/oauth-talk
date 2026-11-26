<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { onUnmounted, ref, watch } from "vue";

const { $clicks } = useSlideContext();

const registering = ref(false);
let release: ReturnType<typeof setTimeout> | undefined;

watch($clicks, (now, before) => {
  clearTimeout(release);
  registering.value = now === 1 && before === 0;
  if (registering.value) release = setTimeout(() => (registering.value = false), 1150);
});
onUnmounted(() => clearTimeout(release));
</script>

<template>
  <div class="registration">
    <div class="kicker">Before any flow</div>
    <h2>Botify registers with VisitStats</h2>

    <div class="stage">
      <div class="side">
        <div class="credentials reveal" :class="{ on: $clicks >= 1 && !registering }">
          <div class="row">
            <span class="key">client_id</span>
            <span class="value">botify</span>
            <span class="tag public">public</span>
          </div>
          <div class="row">
            <span class="key">client_secret</span>
            <span class="value">s3cr3t-<span class="masked">••••••••</span></span>
            <span class="tag back">back channel only</span>
          </div>
          <div class="row">
            <span class="key">redirect_uri</span>
            <span class="value">https://app.botify.example/cb</span>
          </div>
        </div>

        <div class="attempts reveal" :class="{ on: $clicks >= 2 }">
          <div class="attempt ok">
            <span class="mark">✓</span>
            <code>redirect_uri=https://app.botify.example/cb</code>
          </div>
          <div class="attempt ko">
            <span class="mark">✕</span>
            <code>redirect_uri=https://evil.example/cb</code>
          </div>
        </div>

      </div>
      <div class="form" :class="{ centered: $clicks === 0 || registering }">
        <BrowserWindow url="developers.visitstats.example/apps/new">
          <div class="top"><div class="brand">VisitStats <span>for developers</span></div><DevBadge /></div>
          <h3>New app</h3>
          <label>Name</label>
          <div class="field">Botify</div>
          <label>Redirect URI</label>
          <div class="field mono">https://app.botify.example/cb</div>
          <div class="button">Register<ClickCursor v-if="registering" class="cursor" /></div>
        </BrowserWindow>
        <div class="sticker" :class="{ on: $clicks >= 1 && !registering, late: $clicks === 1 }">by hand · in advance</div>
      </div>

    </div>

  </div>
</template>

<style scoped>
.registration {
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
  text-wrap: balance;
}

.stage {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 720px;
  gap: 80px;
  align-items: start;
}

.form {
  position: relative;
}

.form,
.credentials,
.attempts {
  transition:
    translate 0.8s cubic-bezier(0.65, 0, 0.35, 1),
    opacity 0.5s ease;
}

.form.centered {
  translate: -480px 0;
}

.top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
}

.brand {
  white-space: nowrap;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 30px;
  color: var(--role-as);
}

.brand span {
  font-weight: 500;
  color: var(--muted);
}

h3 {
  margin: 18px 0 26px;
  font-family: var(--font-display);
  font-size: 40px;
  font-weight: 700;
}

label {
  display: block;
  margin-bottom: 10px;
  font-size: 20px;
  font-weight: 600;
  color: var(--accent-pale);
}

.field {
  margin-bottom: 24px;
  padding: 14px 20px;
  border: 2px solid var(--border);
  border-radius: 12px;
  background: var(--bg);
  font-size: 26px;
}

.field.mono {
  font-family: var(--font-mono);
  font-size: 22px;
}

.button {
  position: relative;
  padding: 16px;
  border-radius: 12px;
  background: var(--role-as);
  color: #1b1530;
  text-align: center;
  font-size: 26px;
  font-weight: 700;
}

.cursor {
  left: 58%;
  top: 60%;
}

.side {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 44px;
}

.credentials {
  padding: 30px 36px;
  border-radius: 22px;
  border: 2px solid var(--border);
  background: var(--surface);
  display: grid;
  gap: 22px;
}

.row {
  display: grid;
  grid-template-columns: 220px 1fr auto;
  align-items: center;
  gap: 16px;
  font-family: var(--font-mono);
  font-size: 25px;
}

.key {
  color: var(--muted);
}

.value {
  color: var(--text);
  white-space: nowrap;
}

.masked {
  letter-spacing: 0.1em;
  color: var(--muted);
}

.tag {
  padding: 4px 14px;
  border-radius: 999px;
  font-family: var(--font-body);
  font-size: 19px;
  font-weight: 600;
  white-space: nowrap;
}

.tag.public {
  background: var(--surface-2);
  color: var(--accent-pale);
}

.tag.back {
  background: rgba(153, 235, 71, 0.15);
  color: var(--back);
}

.attempts {
  display: grid;
  gap: 18px;
}

.attempt {
  display: flex;
  align-items: center;
  gap: 20px;
  font-size: 25px;
}

.attempt code {
  padding: 0;
  background: none;
  font-family: var(--font-mono);
  font-size: 25px;
}

.mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  font-weight: 700;
}

.ok .mark {
  background: rgba(153, 235, 71, 0.15);
  color: var(--back);
}

.ok code {
  color: var(--text);
}

.ko .mark {
  background: rgba(255, 92, 122, 0.15);
  color: var(--danger);
}

.ko code {
  color: var(--danger);
  text-decoration: line-through;
  text-decoration-thickness: 3px;
}

.sticker {
  position: absolute;
  top: -36px;
  right: -30px;
  padding: 12px 24px;
  border-radius: 12px;
  background: #ffd166;
  color: #1b1530;
  font-family: var(--font-display);
  font-size: 30px;
  font-weight: 700;
  rotate: 4deg;
  box-shadow: 0 14px 28px -10px rgba(0, 0, 0, 0.6);
  opacity: 0;
  scale: 1.6;
  transition:
    opacity 0.3s ease,
    scale 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.sticker.on {
  opacity: 1;
  scale: 1;
}

.sticker.on.late {
  transition-delay: 0.9s;
}
</style>
