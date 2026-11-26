<script setup lang="ts">
import { useSlideContext } from "@slidev/client";

const { $clicks } = useSlideContext();
</script>

<template>
  <div class="cold-open">
    <div class="form">
      <PasswordForm :state="$clicks === 0 ? 'empty' : $clicks === 1 ? 'typing' : 'filled'" />
    </div>
  </div>
</template>

<style scoped>
.cold-open {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
}

.form {
  width: 720px;
}
</style>
