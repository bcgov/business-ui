<script setup lang="ts">
defineProps<{
  message: string | undefined
  id: string | undefined
}>()
</script>

<template>
  <div
    v-if="message"
    :id
    role="alert"
    class="text-error"
  >
    <span class="error-message-icon error-message-icon-inline">{{ message }}</span>
  </div>
</template>
