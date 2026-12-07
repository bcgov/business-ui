<script setup lang="ts">
defineProps<{ hideHeader?: boolean }>()

const { t } = useI18n()
const numbers = useAppConfig().businessHelpContact === 'registries' ? 'contactInfo.registries' : 'contactInfo'

const contact: ConnectContactItem[] = [
  {
    type: 'phone',
    title: t('contactInfo.tollFree.title'),
    value: t(`${numbers}.tollFree.value`),
    href: t(`${numbers}.tollFree.href`)
  },
  {
    type: 'phone',
    title: t('contactInfo.victoriaOffice.title'),
    value: t(`${numbers}.victoriaOffice.value`),
    href: t(`${numbers}.victoriaOffice.href`)
  },
  {
    type: 'email',
    title: t('contactInfo.email.title'),
    value: t('contactInfo.email.value'),
    href: t('contactInfo.email.href')
  }
]
</script>

<template>
  <div class="space-y-4" data-testid="business-help-contact">
    <div v-if="!hideHeader">
      <p>
        <strong>
          {{ $t('label.bcRegistriesContactInformation') }}
        </strong>
      </p>
      <p>
        {{ $t(`${numbers}.hours.value`) }}
      </p>
    </div>
    <ConnectContactDisplay :contact />
  </div>
</template>
