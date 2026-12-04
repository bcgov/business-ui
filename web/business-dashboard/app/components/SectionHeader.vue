<script setup lang="ts">
defineOptions({ inheritAttrs: false })
</script>

<template>
  <div class="flex min-h-12 flex-wrap items-center gap-x-2 pb-2">
    <h2 class="grow" v-bind="$attrs">
      <slot />
    </h2>
    <slot name="actions" />
  </div>
</template>
