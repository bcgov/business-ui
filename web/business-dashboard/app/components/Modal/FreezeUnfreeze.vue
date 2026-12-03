<script setup lang="ts">
const emit = defineEmits<{ close: [], saved: [] }>()

const { business } = storeToRefs(useBusinessStore())
const { postFiling } = useBusinessService()

// read once: the label must not flip when the reload after filing lands
const isFrozen = !!business.value?.adminFreeze
const hasSubmitFailed = ref(false)
const isSubmitting = ref(false)

async function submit() {
  isSubmitting.value = true
  hasSubmitFailed.value = false
  try {
    const today = getToday()
    const body = buildStaffFilingBody(business.value!, FilingType.ADMIN_FREEZE, buildFreezeData(isFrozen), today)
    await postFiling(business.value!.identifier, body)
    emit('saved')
  } catch (error) {
    console.error('Failed to file the admin freeze', error)
    hasSubmitFailed.value = true
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <UModal
    :close="{ disabled: isSubmitting }"
    open
    :title="$t(isFrozen ? 'staffFiling.menu.adminUnfreeze' : 'staffFiling.menu.adminFreeze')"
    :ui="BRAND_HEADER_MODAL_UI"
    @update:open="emit('close')"
  >
    <template #body>
      <div class="space-y-4" data-testid="freeze-modal">
        <i18n-t
          :keypath="isFrozen ? 'modal.freeze.unfreezeDescription' : 'modal.freeze.freezeDescription'"
          scope="global"
          tag="p"
        >
          <template #business>
            <strong>{{ business?.legalName }}, {{ business?.identifier }}</strong>
          </template>
        </i18n-t>
        <UAlert
          v-if="hasSubmitFailed"
          color="error"
          data-testid="freeze-error"
          :description="$t('modal.staffFiling.submitError')"
          icon="i-mdi-alert"
          variant="subtle"
        />
        <div class="flex justify-end gap-2">
          <UButton
            data-testid="freeze-submit"
            :label="$t('modal.freeze.file')"
            :loading="isSubmitting"
            @click="submit"
          />
          <UButton
            data-testid="freeze-cancel"
            :disabled="isSubmitting"
            :label="$t('label.cancel')"
            variant="outline"
            @click="emit('close')"
          />
        </div>
      </div>
    </template>
  </UModal>
</template>
