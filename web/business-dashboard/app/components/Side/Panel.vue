<script setup lang="ts">
defineProps<{
  action?: { disabled?: boolean, icon: string, label: string }
  name: string
  title: string
}>()

defineEmits<{ action: [] }>()
</script>

<template>
  <section :data-testid="`side-panel-${name}`">
    <div class="flex min-h-10 flex-wrap items-center gap-x-2 pb-2">
      <h2 class="grow whitespace-nowrap text-lg font-bold" :data-testid="`side-panel-${name}-title`">
        {{ title }}
      </h2>
      <slot name="badge" />
      <UButton
        v-if="action"
        class="px-2"
        :data-testid="`side-panel-${name}-action`"
        :disabled="action.disabled"
        :icon="action.icon"
        :label="action.label"
        variant="ghost"
        @click="$emit('action')"
      />
    </div>
    <div class="overflow-hidden rounded bg-shade-inverted">
      <slot />
    </div>
  </section>
</template>
