<script setup lang="ts">
import type { Ref } from 'vue'

defineProps<{
  label: string
}>()

const divided = inject<Ref<boolean>>('formReviewDivided', ref(true))
</script>

<template>
  <div
    class="flex flex-col gap-4 sm:flex-row sm:gap-6"
    :class="{ 'py-6 first:pt-0 last:pb-0': divided }"
  >
    <dt class="w-full font-bold text-neutral-highlighted sm:basis-1/4">
      {{ label }}
    </dt>
    <dd class="min-w-0 flex-1 whitespace-pre-line break-words">
      <slot />
    </dd>
  </div>
</template>
