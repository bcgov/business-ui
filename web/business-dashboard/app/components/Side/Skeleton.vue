<script setup lang="ts">
defineProps<{ name: string, rows?: number }>()
</script>

<template>
  <div
    aria-busy="true"
    class="divide-y divide-line-muted"
    :data-testid="`side-skeleton-${name}`"
  >
    <div
      v-for="row in rows || 2"
      :key="row"
      class="px-4 py-3.5"
    >
      <USkeleton class="h-5 w-2/3 rounded" />
    </div>
  </div>
</template>
