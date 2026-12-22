<script setup lang="ts">
import type { FormError, Form } from '@nuxt/ui'

const props = defineProps<{
  name?: string
  entityType?: string
  /** Staff only: shows the Completing Party name in its own section, above the Authorization section */
  showCompletingParty?: boolean
  /** Staff only: one card titled "Completing Authorization" with the Completing Party name */
  includeCompletingParty?: boolean
}>()

const { t } = useI18n()

/** Either layout collects the name and uses the completing party wording */
const hasCompletingParty = computed(() => props.showCompletingParty || props.includeCompletingParty)

const confirmAuthorizationSchema = computed(() =>
  hasCompletingParty.value ? getConfirmAuthorizationStaffSchema() : getConfirmAuthorizationSchema()
)

const model = defineModel<ConfirmAuthorizationSchema>({ required: true })

const [DefineCompletingPartyField, CompletingPartyField] = createReusableTemplate()

const formRef = useTemplateRef<Form<ConfirmAuthorizationSchema>>('confirm-authorization-form')

const formError = computed<FormError | undefined>(() =>
  formRef.value?.getErrors()?.find(e => e.name === 'isAuthorized')
)
const completingPartyError = computed<FormError | undefined>(() =>
  formRef.value?.getErrors()?.find(e => e.name === 'completingParty')
)

const entityType = computed(() => props.entityType || '[entity type]')
const completingPartyName = computed(() => model.value.completingParty?.trim() || '[Completing Party]')

const authorizationLabel = computed(() =>
  hasCompletingParty.value
    ? t('text.confirmAuthorizationIsAuthorizedStaff', {
      completingParty: completingPartyName.value,
      entityType: entityType.value
    })
    : t('text.confirmAuthorizationIsAuthorized', {
      entitytype: entityType.value
    })
)

const today = toReadableDate(getToday())

defineExpose({
  formRef
})
</script>

<template>
  <UForm
    ref="confirm-authorization-form"
    :schema="confirmAuthorizationSchema"
    nested
    :name
  >
    <DefineCompletingPartyField>
      <ConnectFieldset
        :label="$t('label.completingParty')"
        :error="completingPartyError"
        :show-error-msg="false"
        padding-class="padding-x-default py-8"
      >
        <ConnectFormInput
          v-model="model.completingParty"
          input-id="completing-party-input"
          :label="$t('label.legalNameOfCompletingParty')"
          name="completingParty"
          data-testid="completing-party-input"
        />
      </ConnectFieldset>
    </DefineCompletingPartyField>

    <!-- Completing Party (staff only) -->
    <div
      v-if="props.showCompletingParty && !props.includeCompletingParty"
      class="space-y-6 bg-shade rounded pb-6"
      data-testid="completing-party-section"
    >
      <h2>{{ $t('label.completingParty') }}</h2>
      <div class="bg-white rounded w-full">
        <CompletingPartyField />
      </div>
    </div>

    <!-- Authorization -->
    <div class="bg-shade rounded">
      <div class="bg-white rounded w-full">
        <div class="padding-x-default pt-8 space-y-8">
          <h2 class="flex items-center gap-2.5 text-base border-b border-line-highlighted pb-4">
            <UIcon name="i-mdi-shield-check-outline" class="size-6 shrink-0 text-midnightBlue-900" />
            {{ props.includeCompletingParty ? $t('label.completingAuthorization') : $t('label.authorization') }}
          </h2>
          <p>
            {{
              hasCompletingParty
                ? $t('text.confirmAuthorizationDescriptionStaff', { entityType })
                : $t('text.confirmAuthorizationDescription', { entityType })
            }}
          </p>
        </div>
        <div v-if="props.includeCompletingParty" data-testid="completing-party-section">
          <CompletingPartyField />
        </div>
        <ConnectFieldset
          :label="$t('label.confirmAuthorization')"
          :error="formError"
          :show-error-msg="true"
          padding-class="padding-x-default py-8"
          data-testid="confirm-authorization-section"
        >
          <UFormField
            name="isAuthorized"
            :ui="{
              error: 'sr-only'
            }"
          >
            <template #default>
              <div class="bg-shade rounded p-4">
                <UCheckbox
                  v-model="model.isAuthorized"
                  aria-describedby="confirm-authorization-description"
                  :aria-label="authorizationLabel"
                  :ui="{ label: 'group-has-[button[aria-invalid=true]]:text-inherit' }"
                  :label="authorizationLabel"
                />
              </div>
              <div class="flex flex-col text-base gap-2 mt-4">
                <div class="font-bold">
                  {{ $t('label.date') }}: {{ today }}
                </div>
                <ConnectI18nHelper
                  id="confirm-authorization-description"
                  as="p"
                  translation-path="text.offenceToMakeMisleadingStatement"
                  :entitytype="entityType"
                />
              </div>
            </template>
          </UFormField>
        </ConnectFieldset>
      </div>
    </div>
  </UForm>
</template>
