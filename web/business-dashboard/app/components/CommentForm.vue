<script setup lang="ts">
const props = defineProps<{
  /** starts the text box id and the button / error test ids */
  idPrefix: string
  label: string
  requiredMessage: string
  save: (comment: string) => Promise<unknown>
}>()
const emit = defineEmits<{ cancel: [], saved: [] }>()
const isSaving = defineModel<boolean>('saving', { default: false })

const schema = getCommentSchema(props.requiredMessage)
const state = reactive({ comment: '' })
const hasSaveFailed = ref(false)
const maxLength = COMMENT_MAX_LENGTH

watch(state, () => {
  hasSaveFailed.value = false
})

// on failure the text is kept and the error shown
async function submit() {
  isSaving.value = true
  try {
    await props.save(state.comment)
    emit('saved')
  } catch (error) {
    console.error('Failed to save the comment.', error)
    hasSaveFailed.value = true
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <UForm
    class="space-y-2"
    :disabled="isSaving"
    :schema
    :state
    @submit="submit"
  >
    <UFormField
      eager-validation
      :help="`${state.comment.length} / ${maxLength}`"
      name="comment"
      :ui="{ help: 'text-right' }"
    >
      <ConnectTextarea
        :id="`${idPrefix}-textarea`"
        v-model="state.comment"
        :label
        :maxlength="maxLength"
        :maxrows="8"
        :rows="5"
      />
    </UFormField>
    <UAlert
      v-if="hasSaveFailed"
      color="error"
      :data-testid="`${idPrefix}-error`"
      :description="$t('modal.comment.saveError')"
      icon="i-mdi-alert"
      variant="subtle"
    />
    <div class="flex justify-end gap-2">
      <UButton
        :data-testid="`${idPrefix}-cancel-btn`"
        :disabled="isSaving"
        :label="$t('label.cancel')"
        variant="outline"
        @click="emit('cancel')"
      />
      <UButton
        :data-testid="`${idPrefix}-save-btn`"
        :label="$t('label.save')"
        :loading="isSaving"
        type="submit"
      />
    </div>
  </UForm>
</template>
