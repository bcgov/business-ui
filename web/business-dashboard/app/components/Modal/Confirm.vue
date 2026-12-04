<script setup lang="ts">
const props = defineProps<{
  cancelLabel: string
  /** closes the dialog itself when it succeeds; a rejection shows the error text */
  confirm: () => Promise<unknown>
  confirmLabel: string
  description: string
  errorText: string
  /** test ids: `<name>-modal`, `<name>-modal-confirm-btn`, ... */
  name: string
  title: string
}>()
const emit = defineEmits<{ close: [] }>()

const hasFailed = ref(false)
const isConfirming = ref(false)

async function onConfirm() {
  hasFailed.value = false
  isConfirming.value = true
  try {
    await props.confirm()
  } catch (e) {
    console.error(`Failed: ${props.title}.`, e)
    hasFailed.value = true
  }
  isConfirming.value = false
}

// attributes on a modal's root do not reach the dialog element
const dialogAttrs = computed<Record<string, string>>(() => ({ 'data-testid': `${props.name}-modal` }))
</script>

<template>
  <UModal
    :close="false"
    :content="dialogAttrs"
    :description="description"
    overlay
    :title="title"
  >
    <template #content>
      <div class="flex flex-col gap-6 p-10">
        <h2 aria-hidden="true" class="text-2xl font-semibold text-neutral-highlighted">
          {{ title }}
        </h2>
        <p aria-hidden="true" :data-testid="`${name}-modal-description`">
          {{ description }}
        </p>
        <p
          v-if="hasFailed"
          class="text-error"
          :data-testid="`${name}-modal-error`"
          role="alert"
        >
          {{ errorText }}
        </p>
        <div class="flex flex-wrap justify-center gap-4">
          <UButton
            :data-testid="`${name}-modal-cancel-btn`"
            :disabled="isConfirming"
            :label="cancelLabel"
            size="xl"
            variant="outline"
            @click="emit('close')"
          />
          <UButton
            :data-testid="`${name}-modal-confirm-btn`"
            :label="confirmLabel"
            :loading="isConfirming"
            size="xl"
            @click="onConfirm"
          />
        </div>
      </div>
    </template>
  </UModal>
</template>
