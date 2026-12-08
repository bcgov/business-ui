<script setup lang="ts">
import type { VNode } from 'vue'

/** The connect error modal's props and status-keyed wording, in the icon-on-top template. */
const {
  error,
  i18nPrefix,
  buttons = [
    { label: useNuxtApp().$i18n.t('label.close'), shouldClose: true }
  ],
  preferErrorMessage = false
} = defineProps<{
  buttons?: ConnectModalButton[]
  contactInfo?: VNode
  error: unknown
  i18nPrefix: string
  preferErrorMessage?: boolean
}>()
defineEmits<{ close: [] }>()

const { t, te } = useI18n()
const status = getErrorStatus(error)
const message = getErrorMessage(error)

const fromStatus = (key: string) =>
  te(`${i18nPrefix}.${status}.${key}`) ? t(`${i18nPrefix}.${status}.${key}`) : t(`${i18nPrefix}.undefined.${key}`)

const title = fromStatus('title')
const description = (preferErrorMessage && message) ? message : fromStatus('description')
</script>

<template>
  <ModalImportant
    :description="description"
    :dismissible="false"
    test-prefix="error-modal"
    :title="title"
  >
    <p aria-hidden="true" data-testid="error-modal-description">
      {{ description }}
    </p>
    <component :is="contactInfo" v-if="contactInfo" />
    <template #actions>
      <template v-for="button in buttons" :key="button.label">
        <UButton
          v-if="button.shouldClose"
          v-bind="button"
          class="w-full justify-center sm:w-min sm:justify-normal"
          size="xl"
          @click="$emit('close')"
        />
        <UButton
          v-else
          v-bind="button"
          class="w-full justify-center sm:w-min sm:justify-normal"
          size="xl"
        />
      </template>
    </template>
  </ModalImportant>
</template>
