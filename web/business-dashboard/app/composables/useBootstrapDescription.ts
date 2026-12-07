/** What the temp registration is, e.g. "BC Limited Company Incorporation Application". */
export const useBootstrapDescription = () => {
  const t = useNuxtApp().$i18n.t
  const bootstrapStore = useBusinessBootstrapStore()
  const { getFilingName } = useFiling()

  const bootstrapDescription = computed(() => {
    const { bootstrapFiling, bootstrapFilingStatus, bootstrapFilingType, bootstrapLegalType } = bootstrapStore
    if (!bootstrapFiling || !bootstrapFilingType) {
      return ''
    }
    const filingData = bootstrapFiling.filing[bootstrapFilingType] as { type?: FilingSubType } | undefined
    const filingName = getFilingName(bootstrapFilingType, filingData?.type, undefined, bootstrapFilingStatus)
    if (bootstrapFilingType === FilingType.AMALGAMATION_APPLICATION) {
      return filingName
    }
    const doingBusinessAs = bootstrapLegalType === CorpTypeCd.SOLE_PROP ? ` / ${t('label.doingBusinessAs')}` : ''
    return `${getCorpFullDescription(bootstrapLegalType)}${doingBusinessAs} ${filingName}`
  })

  return { bootstrapDescription }
}
