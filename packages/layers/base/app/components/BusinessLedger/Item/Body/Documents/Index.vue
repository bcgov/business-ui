<script setup lang="ts">
const filing = inject<BusinessLedgerItem>('filing')!
const isLocked = inject<Ref<boolean>>('lockedDocuments')
const lockedDocumentsText = inject<string>('lockedDocumentsText')
const overrideGetDocumentFn = inject<OverrideGetDocumentDownloadFn>('overrideGetDocumentFn')

const { documents } = useBusinessLedger(filing)
const { getDocument } = useBusinessService()

const downloadingIndex = ref(-1)
const downloadingAll = ref(false)

const BusinessHelpContact = resolveComponent('BusinessHelpContact')

const download = async (document: BusinessDocument, index: number) => {
  downloadingIndex.value = index
  try {
    const documentBlob = overrideGetDocumentFn
      ? await overrideGetDocumentFn(document, filing.businessIdentifier, filing.filingId)
      : await getDocument(document.link)
    downloadFile(documentBlob, document.filename)
  } catch {
    useModal().errorModal.open({
      error: { statusCode: 500 },
      i18nPrefix: 'modal.error.documentDownload',
      buttons: [{ label: 'OK', shouldClose: true }],
      contactInfo: h(BusinessHelpContact)
    })
  }
  downloadingIndex.value = -1
}

const downloadAll = async () => {
  downloadingAll.value = true
  const promises = documents.value.map(document =>
    download(document, -1)
  )
  await Promise.all(promises)
  downloadingAll.value = false
}
</script>

<template>
  <div class="-ml-2.5" data-testid="document-list">
    <p v-if="!documents.length" class="ml-2.5 text-sm">
      {{ $t('text.noDocumentsAvailable') }}
    </p>
    <div v-for="(document, index) in documents" :key="index">
      <template v-if="isLocked">
        <UTooltip
          arrow
          :content="{ side: 'top' }"
          :disabled="!lockedDocumentsText"
          :text="lockedDocumentsText"
          :ui="{
            content: 'max-w-xs *:text-wrap *:whitespace-normal h-full'
          }"
        >
          <UButton
            class="px-2.5"
            color="neutral"
            disabled
            :label="document.title"
            leading-icon="i-mdi-file-lock-outline"
            variant="ghost"
          />
        </UTooltip>
      </template>
      <template v-else>
        <UButton
          class="px-2.5"
          :disabled="downloadingIndex !== -1 || downloadingAll"
          :label="document.title"
          leading-icon="i-mdi-file-pdf-outline"
          :loading="downloadingIndex === index"
          variant="ghost"
          @click="download(document, index)"
        />
      </template>
    </div>
    <div>
      <UButton
        v-if="documents.length > 1 && !isLocked"
        class="px-2.5"
        :color="isLocked ? 'neutral' : 'primary'"
        :disabled="downloadingIndex !== -1 || downloadingAll || isLocked"
        :label="$t('label.downloadAll')"
        :leading-icon="isLocked ? 'i-mdi-download-locked' : 'i-mdi-download'"
        :loading="downloadingAll"
        variant="ghost"
        @click="downloadAll"
      />
    </div>
  </div>
</template>
