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
    <SectionHeader class="whitespace-nowrap" :data-testid="`side-panel-${name}-title`">
      {{ title }}
      <template #actions>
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
      </template>
    </SectionHeader>
    <div class="overflow-hidden rounded bg-shade-inverted">
      <slot />
    </div>
  </section>
</template>
