<script setup lang="ts">
const props = defineProps<{
  name: string
  /** where the amalgamation is started */
  to: string
}>()
const emit = defineEmits<{ close: [] }>()

const { t } = useI18n()

// plain text for the dialog's accessible description
const description = computed(() => t(
  'modal.amalgamation.description',
  { boldEnd: '', boldStart: '', italicEnd: '', italicStart: '', name: props.name }
))
</script>

<template>
  <ModalImportant
    :description="description"
    test-prefix="amalgamation-modal"
    :title="$t('modal.amalgamation.title')"
  >
    <ConnectI18nHelper
      aria-hidden="true"
      as="p"
      data-testid="amalgamation-modal-description"
      :name="name"
      translation-path="modal.amalgamation.description"
    />
    <template #actions>
      <UButton
        data-testid="amalgamation-modal-cancel-btn"
        :label="$t('label.cancel')"
        size="xl"
        variant="outline"
        @click="emit('close')"
      />
      <UButton
        data-testid="amalgamation-modal-continue-btn"
        external
        :label="$t('modal.amalgamation.continue')"
        size="xl"
        :to="to"
        trailing-icon="i-mdi-chevron-right"
      />
    </template>
  </ModalImportant>
</template>
