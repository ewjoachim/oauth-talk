<script setup lang="ts">
defineProps<{
  provider: string;
  client: string;
  domain?: string;
  permissions: { label: string; note?: string }[];
  cursor?: boolean;
}>();
</script>

<template>
  <div class="consent">
    <div class="left">
      <div class="provider">{{ provider }}</div>
      <div class="icons">
        <span class="icon client">{{ client[0] }}</span>
        <span class="swap" aria-hidden="true">⇄</span>
        <span class="icon">{{ provider[0] }}</span>
      </div>
      <div class="client-name">{{ client }}</div>
      <div v-if="domain" class="domain">{{ domain }}</div>
      <div class="wants">wants to connect to your {{ provider }} account</div>
    </div>
    <div class="right">
      <div class="heading">Permissions</div>
      <div v-for="permission in permissions" :key="permission.label" class="permission">
        <span class="check">✓</span>
        <div>
          <div class="label">{{ permission.label }}</div>
          <div v-if="permission.note" class="note">{{ permission.note }}</div>
          <slot name="after-permission" />
        </div>
      </div>
      <div class="buttons">
        <span class="deny">Deny</span>
        <span class="allow">Allow<ClickCursor v-if="cursor" class="cursor" /></span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.consent {
  display: grid;
  grid-template-columns: 1fr 1.25fr;
  border-radius: 20px;
  background: #fff;
  color: #1d1b2e;
  font-family: var(--font-body);
  overflow: hidden;
}

.left {
  padding: 44px 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  border-right: 1px solid #ececf3;
}

.provider {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 40px;
  color: #d9466f;
}

.icons {
  margin: 26px 0 22px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.icon {
  display: grid;
  place-items: center;
  width: 70px;
  height: 70px;
  border: 1px solid #e3e1ec;
  border-radius: 16px;
  background: #f7f7fb;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 32px;
  color: #d9466f;
}

.icon.client {
  color: #7b3fe4;
}

.swap {
  font-size: 26px;
  color: #b9b6c8;
}

.client-name {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 36px;
}

.domain {
  margin-top: 4px;
  font-family: var(--font-mono);
  font-size: 20px;
  color: #7b3fe4;
}

.wants {
  margin-top: 8px;
  font-size: 21px;
  color: #6b6880;
  text-wrap: balance;
}

.right {
  padding: 44px 40px 36px;
  display: flex;
  flex-direction: column;
}

.heading {
  margin-bottom: 18px;
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #8f8ca3;
}

.permission {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.check {
  display: grid;
  place-items: center;
  flex: none;
  width: 30px;
  height: 30px;
  margin-top: 2px;
  border-radius: 7px;
  background: #7b3fe4;
  color: #fff;
  font-size: 18px;
  font-weight: 700;
}

.label {
  font-size: 25px;
}

.note {
  margin-top: 4px;
  font-size: 19px;
  font-style: italic;
  color: #6b6880;
}

.buttons {
  margin-top: auto;
  padding-top: 40px;
  display: flex;
  justify-content: flex-end;
  gap: 16px;
}

.buttons span {
  padding: 12px 30px;
  border-radius: 10px;
  font-size: 22px;
}

.deny {
  border: 1px solid #dddbe7;
}

.allow {
  position: relative;
  background: #7b3fe4;
  color: #fff;
}
</style>

<style scoped>
.cursor {
  left: 60%;
  top: 62%;
}
</style>
