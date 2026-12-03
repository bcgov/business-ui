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

// attributes on a modal's root do not reach the dialog element
const dialogAttrs: Record<string, string> = { 'data-testid': 'amalgamation-modal' }
</script>

<template>
  <UModal
    :close="false"
    :content="dialogAttrs"
    :description="description"
    overlay
    :title="$t('modal.amalgamation.title')"
  >
    <template #content>
      <div class="flex flex-col gap-6 p-10">
        <UIcon
          class="size-9 shrink-0 self-center text-error"
          data-testid="amalgamation-modal-icon"
          name="i-mdi-information-outline"
        />
        <h2
          aria-hidden="true"
          class="text-center text-2xl font-semibold text-neutral-highlighted"
          data-testid="amalgamation-modal-title"
        >
          {{ $t('modal.amalgamation.title') }}
        </h2>
        <ConnectI18nHelper
          aria-hidden="true"
          as="p"
          data-testid="amalgamation-modal-description"
          :name="name"
          translation-path="modal.amalgamation.description"
        />
        <div class="flex flex-wrap justify-center gap-4">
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
        </div>
      </div>
    </template>
  </UModal>
</template>
