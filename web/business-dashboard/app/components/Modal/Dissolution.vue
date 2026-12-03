<script setup lang="ts">
const props = defineProps<{
  /** creates the dissolution draft and leaves the dashboard */
  confirm: () => Promise<unknown>
  legalType?: string
  name: string
  /** the business cannot be dissolved until it is in good standing */
  notInGoodStanding?: boolean
}>()
const emit = defineEmits<{ close: [] }>()

const { t } = useI18n()
const hasFailed = ref(false)
const isConfirming = ref(false)

const wording = computed(() => `modal.dissolution.confirm.${getDissolutionWording(props.legalType)}`)
const title = computed(() =>
  props.notInGoodStanding ? t('modal.dissolution.notGoodStanding.title') : t(`${wording.value}.title`)
)
// plain text for the dialog's accessible description
const description = computed(() => props.notInGoodStanding
  ? t('modal.dissolution.notGoodStanding.reason')
  : t(`${wording.value}.description`, { boldEnd: '', boldStart: '', italicEnd: '', italicStart: '', name: props.name })
)

async function onConfirm() {
  hasFailed.value = false
  isConfirming.value = true
  try {
    await props.confirm()
  } catch (e) {
    console.error('Failed to start the dissolution.', e)
    hasFailed.value = true
    isConfirming.value = false
  }
}

// attributes on a modal's root do not reach the dialog element
const dialogAttrs: Record<string, string> = { 'data-testid': 'dissolution-modal' }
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
        <UIcon
          class="size-9 shrink-0 self-center text-error"
          data-testid="dissolution-modal-icon"
          name="i-mdi-information-outline"
        />
        <h2
          aria-hidden="true"
          class="text-center text-2xl font-semibold text-neutral-highlighted"
          data-testid="dissolution-modal-title"
        >
          {{ title }}
        </h2>
        <template v-if="notInGoodStanding">
          <p aria-hidden="true">
            {{ $t('modal.dissolution.notGoodStanding.reason') }}
          </p>
          <p>{{ $t('modal.dissolution.notGoodStanding.contact') }}</p>
          <BusinessHelpContact hide-header />
          <div class="flex justify-center">
            <UButton
              data-testid="dissolution-modal-ok-btn"
              :label="$t('modal.dissolution.ok')"
              size="xl"
              variant="outline"
              @click="emit('close')"
            />
          </div>
        </template>
        <template v-else>
          <ConnectI18nHelper
            aria-hidden="true"
            as="p"
            data-testid="dissolution-modal-description"
            :name="name"
            :translation-path="`${wording}.description`"
          />
          <p
            v-if="hasFailed"
            class="text-error"
            data-testid="dissolution-modal-error"
            role="alert"
          >
            {{ $t('modal.dissolution.draftError') }}
          </p>
          <div class="flex flex-wrap justify-center gap-4">
            <UButton
              data-testid="dissolution-modal-cancel-btn"
              :disabled="isConfirming"
              :label="$t('label.cancel')"
              size="xl"
              variant="outline"
              @click="emit('close')"
            />
            <UButton
              data-testid="dissolution-modal-confirm-btn"
              :label="$t(`${wording}.button`)"
              :loading="isConfirming"
              size="xl"
              trailing-icon="i-mdi-chevron-right"
              @click="onConfirm"
            />
          </div>
        </template>
      </div>
    </template>
  </UModal>
</template>
