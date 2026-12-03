<script setup lang="ts">
const MAX_LENGTH = 2000

const props = defineProps<{
  comments: BusinessComment[]
  /** medium screens and up: the panel starts at the filing history's left edge, not the window's */
  overLedger?: boolean
  /** saves the comment; the panel closes once it resolves */
  save: (comment: string) => Promise<unknown>
}>()
const emit = defineEmits<{ close: [saved: boolean] }>()

const { t } = useI18n()
const comment = ref('')
const hasSaveFailed = ref(false)
const isEdited = ref(false)
const isSaving = ref(false)

const remaining = computed(() => MAX_LENGTH - comment.value.length)
const error = computed(() => {
  if (hasSaveFailed.value) {
    return t('modal.comment.saveError')
  }
  if (remaining.value < 0) {
    return t('modal.comment.tooLong', { count: -remaining.value }, -remaining.value)
  }
  return isEdited.value && !comment.value.trim() ? t('modal.comment.required') : undefined
})

watch(comment, () => {
  hasSaveFailed.value = false
  isEdited.value = true
})

// on failure the text is kept and the error shown
async function submit() {
  isEdited.value = true
  if (!comment.value.trim() || remaining.value < 0) {
    return
  }
  isSaving.value = true
  try {
    await props.save(comment.value)
    emit('close', true)
  } catch (e) {
    console.error('Failed to save the comment.', e)
    hasSaveFailed.value = true
  } finally {
    isSaving.value = false
  }
}

// attributes on a modal's root do not reach the dialog element
const dialogAttrs: Record<string, string> = { 'data-testid': 'comment-modal' }
</script>

<template>
  <USlideover
    :close="{ onClick: () => emit('close', false) }"
    :content="dialogAttrs"
    side="left"
    :ui="overLedger ? { content: 'md:left-(--dashboard-main-left,0px)' } : undefined"
    :title="$t('modal.comment.title', { count: comments.length }, comments.length)"
  >
    <template #body>
      <UFormField :error="error" :help="String(remaining)">
        <ConnectTextarea
          id="comment-textarea"
          v-model="comment"
          :label="$t('modal.comment.label')"
          :maxrows="8"
          :rows="5"
        />
      </UFormField>
      <div class="mt-2 flex justify-end gap-2">
        <UButton
          data-testid="comment-save-btn"
          :label="$t('modal.comment.save')"
          :loading="isSaving"
          @click="submit"
        />
        <UButton
          data-testid="comment-cancel-btn"
          :label="$t('label.cancel')"
          variant="outline"
          @click="emit('close', false)"
        />
      </div>
      <ul class="mt-8 divide-y divide-line-muted" data-testid="comment-list">
        <li
          v-for="(item, index) in comments"
          :key="index"
          class="space-y-2 py-3"
        >
          <p class="whitespace-pre-line break-words">
            {{ item.comment }}
          </p>
          <p class="text-sm italic">
            {{ item.submitterDisplayName }} - {{ toPacificDateTime(new Date(item.timestamp)) }}
          </p>
        </li>
      </ul>
    </template>
  </USlideover>
</template>
