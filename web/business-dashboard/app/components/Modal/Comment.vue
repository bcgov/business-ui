<script setup lang="ts">
defineProps<{
  comments: BusinessComment[]
  /** saves the comment; the panel closes once it resolves */
  save: (comment: string) => Promise<unknown>
}>()
const emit = defineEmits<{ close: [saved: boolean] }>()

// attributes on a modal's root do not reach the dialog element
const dialogAttrs: Record<string, string> = { 'data-testid': 'comment-modal' }
</script>

<template>
  <USlideover
    :close="{ onClick: () => emit('close', false) }"
    :content="dialogAttrs"
    side="left"
    :title="$t('modal.comment.title', { count: comments.length }, comments.length)"
  >
    <template #body>
      <CommentForm
        id-prefix="comment"
        :label="$t('modal.comment.label')"
        :required-message="$t('modal.comment.required')"
        :save
        @cancel="emit('close', false)"
        @saved="emit('close', true)"
      />
      <ul class="mt-8 divide-y divide-line-muted" data-testid="comment-list">
        <li
          v-for="(item, index) in comments"
          :key="index"
          class="space-y-2 py-3"
        >
          <p class="whitespace-pre-line wrap-break-word">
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
