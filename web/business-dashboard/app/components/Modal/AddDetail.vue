<script setup lang="ts">
defineProps<{
  /** saves the detail; the modal closes once it resolves */
  save: (comment: string) => Promise<unknown>
}>()
const emit = defineEmits<{ close: [saved: boolean] }>()

const isSaving = ref(false)

// attributes on a modal's root do not reach the dialog element
const dialogAttrs: Record<string, string> = { 'data-testid': 'add-detail-modal' }
</script>

<template>
  <UModal
    :close="{ disabled: isSaving, onClick: () => emit('close', false) }"
    :content="dialogAttrs"
    :dismissible="!isSaving"
    :title="$t('label.addDetail')"
  >
    <template #body>
      <CommentForm
        v-model:saving="isSaving"
        id-prefix="add-detail"
        :label="$t('label.details')"
        :required-message="$t('modal.addDetail.required')"
        :save
        @cancel="emit('close', false)"
        @saved="emit('close', true)"
      />
    </template>
  </UModal>
</template>
