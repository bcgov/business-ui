<script setup lang="ts">
const props = defineProps<{ businessId: string }>()
const emit = defineEmits<{ close: [] }>()

const service = useDashboardService()
const { businessContact } = storeToRefs(useBusinessStore())

const arReminder = ref(true) // the saved value
const isToggled = ref(true) // the switch value
const isFetching = ref(true)
const isSaving = ref(false)
const hasFetchFailed = ref(false)
const hasSaveFailed = ref(false)

onMounted(async () => {
  try {
    arReminder.value = await service.getArReminder(props.businessId)
    isToggled.value = arReminder.value
  } catch (e) {
    console.error('Failed to load the annual report reminder setting.', e)
    hasFetchFailed.value = true
  } finally {
    isFetching.value = false
  }
})

// saves on toggle; on failure the switch goes back to the saved value
async function save(value: boolean) {
  hasSaveFailed.value = false
  isSaving.value = true
  try {
    await service.putArReminder(props.businessId, value)
    arReminder.value = value
  } catch (e) {
    console.error('Failed to save the annual report reminder setting.', e)
    hasSaveFailed.value = true
  } finally {
    isToggled.value = arReminder.value
    isSaving.value = false
  }
}

// attributes on a modal's root do not reach the dialog element
const dialogAttrs: Record<string, string> = { 'data-testid': 'ar-reminders-modal' }
</script>

<template>
  <UModal
    :close="false"
    :content="dialogAttrs"
    :description="$t('modal.arReminders.reminderText')"
    overlay
    :title="$t('modal.arReminders.title')"
  >
    <template #content>
      <div class="flex flex-col gap-6 p-10">
        <h2 aria-hidden="true" class="text-2xl font-semibold text-neutral-highlighted">
          {{ $t('modal.arReminders.title') }}
        </h2>
        <p
          v-if="hasFetchFailed"
          class="py-12 text-center text-error"
          data-testid="ar-reminders-fetch-error"
          role="alert"
        >
          {{ $t('modal.arReminders.fetchError') }}
        </p>
        <template v-else>
          <div>
            <h3 class="font-bold">
              {{ $t('modal.arReminders.reminders') }}
            </h3>
            <div class="flex items-center justify-between gap-4">
              <p>{{ $t('modal.arReminders.reminderText') }}</p>
              <USwitch
                v-model="isToggled"
                data-testid="ar-reminders-switch"
                :disabled="isFetching || isSaving"
                :label="arReminder ? $t('modal.arReminders.emailsOn') : $t('modal.arReminders.emailsOff')"
                :loading="isFetching || isSaving"
                :ui="{ label: 'font-bold' }"
                @update:model-value="save"
              />
            </div>
            <p
              v-if="hasSaveFailed"
              class="text-right text-sm text-error"
              data-testid="ar-reminders-save-error"
              role="alert"
            >
              {{ $t('modal.arReminders.saveError') }}
            </p>
          </div>
          <div v-if="arReminder" data-testid="ar-reminders-email">
            <USeparator class="mb-6" />
            <h3 class="font-bold">
              {{ $t('modal.arReminders.currentEmail') }}
            </h3>
            <p>{{ $t('modal.arReminders.emailText') }}</p>
            <p class="tracking-wide">
              {{ businessContact?.email }}
            </p>
          </div>
          <UAlert
            v-else
            color="warning"
            data-testid="ar-reminders-warning"
            :description="$t('modal.arReminders.offWarning')"
            icon="i-mdi-alert"
            variant="subtle"
          />
        </template>
        <div class="flex justify-center">
          <UButton
            data-testid="ar-reminders-close-btn"
            :disabled="isSaving"
            :label="hasFetchFailed ? $t('label.close') : $t('label.done')"
            size="xl"
            @click="emit('close')"
          />
        </div>
      </div>
    </template>
  </UModal>
</template>
