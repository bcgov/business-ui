import { DateTime } from 'luxon'

/** Keeps the tombstone in step with the loaded business or temp registration. */
export const useDashboardTombstone = (loading: Ref<boolean>) => {
  const t = useNuxtApp().$i18n.t
  const rtc = useRuntimeConfig().public
  const { tombstone } = useConnectTombstone()
  const businessStore = useBusinessStore()
  const { business, businessContact, businessName } = storeToRefs(businessStore)
  const bootstrapStore = useBusinessBootstrapStore()
  const { getStateReason } = useBusinessStateReason()
  const permissionsStore = useBusinessPermissionsStore()
  const { bootstrapDescription } = useBootstrapDescription()
  const { isFlagListed } = useDashboardFlags()
  const { isCompetentAuthority } = useCompetentAuthority()
  const { data: ledger } = useBusinessQuery().ledger(
    () => business.value?.identifier || '',
    undefined,
    { enabled: () => !!business.value?.identifier }
  )

  const notAvailable = t('label.notAvailable')
  const toLongDate = (date?: string | null) => {
    const parsed = toDate(date || '')
    return parsed ? toFormattedDateStr(parsed, DateTime.DATE_FULL) : undefined
  }

  const stateReason = ref('')
  watch(business, async () => {
    stateReason.value = await getStateReason()
  }, { immediate: true })

  const restorationExpiry = computed(() => (business.value as BusinessData | undefined)?.restorationExpiryDate)
  const isActive = computed(() => business.value?.state === EntityState.ACTIVE)
  const isInLimitedRestoration = computed(() => isActive.value && !!restorationExpiry.value)

  // shown to those who can file the consent, while it has not expired
  const hasConsentBadge = (type: 'consentAmalgamationOut' | 'consentContinuationOut', action: AuthorizedAction) =>
    permissionsStore.isAuthorized(action) && hasActiveConsent(ledger.value?.filings || [], type)

  const subtitles = computed<ConnectTombstoneItem[]>(() => {
    if (!business.value) {
      return bootstrapDescription.value ? [{ text: bootstrapDescription.value }] : []
    }
    return [
      { text: getCorpFullDescription(business.value.legalType) },
      ...(isInLimitedRestoration.value
        ? [{ text: t('label.activeUntil', { date: toLongDate(restorationExpiry.value) || `[${t('text.unknown')}]` }) }]
        : [])
    ]
  })

  const details = computed<ConnectTombstoneItem[]>(() => {
    if (!business.value) {
      return []
    }
    if (business.value.state === EntityState.HISTORICAL) {
      return [
        { badge: { label: t('badge.historical') } },
        ...(stateReason.value ? [{ text: stateReason.value }] : [])
      ]
    }
    return [
      ...(isInLimitedRestoration.value ? [{ badge: { label: t('badge.limitedRestoration') } }] : []),
      ...(isActive.value && business.value.inLiquidation
        ? [{ badge: { label: t('badge.inLiquidation'), color: 'warning' as const } }]
        : []),
      ...(isActive.value && hasConsentBadge('consentContinuationOut', AuthorizedAction.CONSENT_CONTINUATION_OUT_FILING)
        ? [{ badge: { label: t('badge.authorizedToContinueOut') } }]
        : []),
      ...(isActive.value && hasConsentBadge('consentAmalgamationOut', AuthorizedAction.CONSENT_AMALGAMATION_OUT_FILING)
        ? [{ badge: { label: t('badge.authorizedToAmalgamateOut') } }]
        : [])
    ]
  })

  const contactChangeUrl = computed(() =>
    isCompetentAuthority.value || isFlagListed(LDFlag.BusinessesToManageInColin, business.value?.identifier)
      ? undefined
      : `${rtc.authWebUrl}businessprofile`
  )

  const phone = computed(() => {
    const contact = businessContact.value
    const ext = contact?.extension || contact?.phoneExtension
    return ext ? `${contact?.phone || ''} Ext: ${ext}` : contact?.phone || notAvailable
  })

  const sideDetails = computed<DashboardSideDetail[]>(() => {
    if (!business.value) {
      return bootstrapStore.bootstrapNrNumber
        ? [{ label: t('label.nameRequest'), name: 'name-request', value: bootstrapStore.bootstrapNrNumber }]
        : []
    }
    const { identifier, foundingDate, taxId } = business.value
    const businessNumber = { label: t('label.businessNumber'), name: 'business-number', value: taxId || notAvailable }
    return [
      ...(businessStore.isFirm()
        ? [
          {
            label: t('label.registrationDate'),
            name: 'registration-date',
            value: toLongDate(foundingDate) || notAvailable
          },
          { label: t('label.registrationNumber'), name: 'registration-number', value: identifier },
          businessNumber
        ]
        : [
          businessNumber,
          { label: t('label.incorporationNumber'), name: 'incorporation-number', value: identifier }
        ]),
      {
        changeTo: contactChangeUrl.value,
        label: t('label.email'),
        name: 'email',
        value: businessContact.value?.email || notAvailable
      },
      { changeTo: contactChangeUrl.value, label: t('label.phone'), name: 'phone', value: phone.value }
    ]
  })

  // set per property: replacing the state here would re-trigger this effect
  watchEffect(() => {
    const state = tombstone.value
    state.details = details.value
    state.loading = loading.value
    state.sideDetails = sideDetails.value
    state.subtitles = subtitles.value
    state.title = { as: 'h1', text: businessName.value || bootstrapStore.bootstrapName || '' }
  })
}
