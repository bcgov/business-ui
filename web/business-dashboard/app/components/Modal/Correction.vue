<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'
import { z } from 'zod'

const props = defineProps<{
  /** starts the correction; the modal closes once it resolves */
  start: (type: CorrectionType) => Promise<unknown>
}>()
const emit = defineEmits<{ close: [started: boolean] }>()

const { t } = useI18n()
const schema = z.object({
  correctionType: z.enum(CorrectionType, { error: t('modal.correction.required') })
})
type CorrectionSchema = z.output<typeof schema>

const state = reactive<Partial<CorrectionSchema>>({ correctionType: undefined })
const hasStartFailed = ref(false)
const isStarting = ref(false)

const items = [
  { label: t('modal.correction.client'), value: CorrectionType.CLIENT },
  { label: t('modal.correction.staff'), value: CorrectionType.STAFF }
]

// on failure the modal stays open with the error
async function onSubmit(event: FormSubmitEvent<CorrectionSchema>) {
  hasStartFailed.value = false
  isStarting.value = true
  try {
    await props.start(event.data.correctionType)
    emit('close', true)
  } catch (e) {
    console.error('Failed to start the correction.', e)
    hasStartFailed.value = true
  } finally {
    isStarting.value = false
  }
}

// attributes on a modal's root do not reach the dialog element
const dialogAttrs: Record<string, string> = { 'data-testid': 'correction-modal' }
</script>

<template>
  <UModal
    :close="{ onClick: () => emit('close', false) }"
    :content="dialogAttrs"
    :description="$t('modal.correction.description')"
    :dismissible="!isStarting"
    :title="$t('modal.correction.title')"
  >
    <template #body>
      <UForm
        id="correction-form"
        class="space-y-4"
        :schema="schema"
        :state="state"
        @submit="onSubmit"
      >
        <UAlert
          v-if="hasStartFailed"
          color="error"
          data-testid="correction-error"
          :title="$t('modal.correction.startError')"
          variant="subtle"
        />
        <UFormField name="correctionType">
          <URadioGroup
            v-model="state.correctionType"
            data-testid="correction-type-radio"
            :items="items"
          />
        </UFormField>
      </UForm>
    </template>
    <template #footer>
      <div class="flex w-full justify-between">
        <UButton
          data-testid="correction-cancel-btn"
          :disabled="isStarting"
          :label="$t('label.cancel')"
          variant="outline"
          @click="emit('close', false)"
        />
        <UButton
          data-testid="correction-start-btn"
          form="correction-form"
          :label="$t('modal.correction.start')"
          :loading="isStarting"
          type="submit"
        />
      </div>
    </template>
  </UModal>
</template>
