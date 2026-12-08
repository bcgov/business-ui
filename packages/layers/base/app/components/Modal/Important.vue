<script setup lang="ts">
/** Modal with the icon on top and a centred title, without a close button. */
const props = withDefaults(defineProps<{
  /** plain text for the dialog's accessible description */
  description: string
  dismissible?: boolean
  /** test id of the dialog and prefix of its icon and title test ids, e.g. 'dissolution-modal' */
  testPrefix: string
  title: string
}>(), { dismissible: true })

// attributes on a modal's root do not reach the dialog element
const dialogAttrs = computed<Record<string, string>>(() => ({ 'data-testid': props.testPrefix }))
</script>

<template>
  <UModal
    :close="false"
    :content="dialogAttrs"
    :description="description"
    :dismissible="dismissible"
    overlay
    :title="title"
  >
    <template #content>
      <div class="flex flex-col gap-6 p-10">
        <UIcon
          class="size-9 shrink-0 self-center text-error"
          :data-testid="`${testPrefix}-icon`"
          name="i-mdi-information-outline"
        />
        <h2
          aria-hidden="true"
          class="text-center text-2xl font-semibold text-neutral-highlighted"
          :data-testid="`${testPrefix}-title`"
        >
          {{ title }}
        </h2>
        <slot />
        <div v-if="$slots.actions" class="flex flex-wrap justify-center gap-4">
          <slot name="actions" />
        </div>
      </div>
    </template>
  </UModal>
</template>
