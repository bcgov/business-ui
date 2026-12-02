<script setup lang="ts">
const props = defineProps<{ filingType: StaffFormType }>()
const emit = defineEmits<{ close: [], saved: [] }>()

const { t } = useI18n()
const businessStore = useBusinessStore()
const { business } = storeToRefs(businessStore)
const { postFiling } = useBusinessService()

const schema = getStaffFilingSchema(props.filingType)
const state = reactive<StaffFormState>({ courtOrderNumber: '', isPlanOfArrangement: false, notation: '' })
const hasSubmitFailed = ref(false)
const isSubmitting = ref(false)

const maxLength = NOTATION_MAX_LENGTH
const isDetail = isDetailForm(props.filingType)
const businessName = computed(() => `${business.value?.legalName}, ${business.value?.identifier}`)
const menuKey = props.filingType === FilingType.DISSOLUTION ? 'administrativeDissolution' : props.filingType
const title = props.filingType === FilingType.PUT_BACK_ON
  ? t('modal.staffFiling.putBackOnTitle')
  : t(`staffFiling.menu.${menuKey}`)
const instruction = isDetail
  ? t('modal.staffFiling.detailInstruction')
  : t('modal.staffFiling.filingInstruction', { filing: t(`filingName.${props.filingType}`) })
const placeholder = isDetail ? t('label.addDetail') : title
const introKey = ({
  [FilingType.DISSOLUTION]: 'modal.staffFiling.dissolveIntro',
  [FilingType.PUT_BACK_ON]: 'modal.staffFiling.putBackOnIntro'
} as Partial<Record<StaffFormType, string>>)[props.filingType]

watch(state, () => {
  hasSubmitFailed.value = false
})

// on failure the input is kept and the error shown
async function submit() {
  isSubmitting.value = true
  try {
    const today = getToday()
    const data = buildStaffFormData(props.filingType, state, today)
    await postFiling(business.value!.identifier, buildStaffFilingBody(business.value!, props.filingType, data, today))
    emit('saved')
  } catch (error) {
    console.error(`Failed to file the ${props.filingType}`, error)
    hasSubmitFailed.value = true
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <UModal
    :close="{ disabled: isSubmitting }"
    :dismissible="false"
    open
    :title
    @update:open="emit('close')"
  >
    <template #body>
      <UForm
        class="space-y-4"
        data-testid="staff-filing-modal"
        :disabled="isSubmitting"
        :schema
        :state
        @submit="submit"
      >
        <i18n-t
          v-if="introKey"
          :keypath="introKey"
          scope="global"
          tag="p"
        >
          <template #business>
            <strong>{{ businessName }}</strong>
          </template>
        </i18n-t>
        <p>{{ instruction }}</p>
        <UFormField
          eager-validation
          :help="`${state.notation.length} / ${maxLength}`"
          name="notation"
          :ui="{ help: 'text-right' }"
        >
          <UTextarea
            v-model="state.notation"
            :aria-label="placeholder"
            class="w-full"
            data-testid="staff-filing-notation"
            :maxlength="maxLength"
            :placeholder
          />
        </UFormField>
        <p>{{ $t('modal.staffFiling.courtOrderHint') }}</p>
        <UFormField name="courtOrderNumber">
          <UInput
            v-model="state.courtOrderNumber"
            :aria-label="$t('label.courtOrderNumber')"
            class="w-full"
            data-testid="staff-filing-court-order-number"
            :placeholder="$t('label.courtOrderNumber')"
          />
        </UFormField>
        <UFormField name="isPlanOfArrangement">
          <UCheckbox
            v-model="state.isPlanOfArrangement"
            data-testid="staff-filing-plan-of-arrangement"
            :label="$t('label.filingPursuantToPlanOfArrangement')"
          />
        </UFormField>
        <UAlert
          v-if="hasSubmitFailed"
          color="error"
          data-testid="staff-filing-error"
          :description="$t('modal.staffFiling.submitError')"
          icon="i-mdi-alert"
          variant="subtle"
        />
        <div class="flex justify-end gap-2">
          <UButton
            data-testid="staff-filing-submit"
            :label="$t('label.save')"
            :loading="isSubmitting"
            type="submit"
          />
          <UButton
            data-testid="staff-filing-cancel"
            :disabled="isSubmitting"
            :label="$t('label.cancel')"
            variant="outline"
            @click="emit('close')"
          />
        </div>
      </UForm>
    </template>
  </UModal>
</template>
