<script setup lang="ts">
const props = withDefaults(defineProps<{
  divided?: boolean
}>(), {
  divided: true
})

// consumed by FormReviewRow so rows know whether to add their own padding
provide('formReviewDivided', toRef(props, 'divided'))
</script>

<template>
  <dl :class="['padding-x-default py-6', divided ? 'divide-y divide-line-muted' : 'space-y-6']">
    <slot />
  </dl>
</template>
