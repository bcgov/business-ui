<script setup lang="ts">
defineProps<{
  textPath: string
  warnings?: string[]
}>()
</script>

<template>
  <div>
    <p>{{ $t(textPath) }}</p>
    <ul v-if="warnings?.length" class="ml-8 list-disc">
      <li
        v-for="warning in warnings"
        :key="warning"
        class="pl-2"
      >
        {{ warning }}
      </li>
    </ul>
  </div>
</template>
