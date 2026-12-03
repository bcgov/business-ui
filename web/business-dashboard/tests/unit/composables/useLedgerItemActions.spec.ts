import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia } from 'pinia'
import { ModalComment, ModalCorrection } from '#components'

const identifier = 'BC1234567'
const tempIdentifier = 'T1234567ab'
const draftId = 555

const mockFlags = ref<Record<string, unknown>>({})
mockNuxtImport('useConnectLaunchDarkly', () => () => ({
  getFeatureFlag: (flag: string) => computed(() => mockFlags.value[flag])
}))

// the action table has its own spec: here every action applies and is allowed unless a test says otherwise
const mockCan = vi.fn()
const mockIsVisible = vi.fn()
const mockIsManagedInColin = ref(false)
mockNuxtImport('useDashboardActions', () => () => ({
  can: mockCan,
  isManagedInColin: mockIsManagedInColin,
  isVisible: mockIsVisible
}))

const mockCreateDraftFiling = vi.fn()
const mockPostFilingComment = vi.fn()
mockNuxtImport('useDashboardService', () => () => ({
  createDraftFiling: mockCreateDraftFiling,
  postFilingComment: mockPostFilingComment
}))

const mockGoToFiling = vi.fn()
mockNuxtImport('useFilingRoutes', () => () => ({ goToFiling: mockGoToFiling }))

const mockDetailComments = ref<BusinessComment[]>([])
const mockLoadComments = vi.fn()
const mockAddComment = vi.fn()
mockNuxtImport('useBusinessLedger', () => () => ({
  addComment: mockAddComment,
  detailComments: mockDetailComments,
  loadComments: mockLoadComments
}))

const mockOpenModal = vi.fn()
mockNuxtImport('useOverlay', () => () => ({
  create: (component: unknown) => ({ open: (props: unknown) => mockOpenModal(component, props) })
}))

const filing = (overrides: Partial<BusinessLedgerItem> = {}) => ({
  effectiveDate: 'Thu, 21 Oct 2021 07:00:00 GMT',
  filingId: 112985,
  isFutureEffective: false,
  name: FilingType.CHANGE_OF_DIRECTORS,
  paymentDate: 'Thu, 21 Oct 2021 20:12:08 GMT',
  status: FilingStatus.COMPLETED,
  submittedDate: 'Thu, 21 Oct 2021 20:12:06 GMT',
  withdrawalPending: false,
  ...overrides
}) as BusinessLedgerItem

const futureEffective = () => filing({
  effectiveDate: 'Fri, 01 Jan 2100 08:00:00 GMT',
  isFutureEffective: true,
  status: FilingStatus.PAID
})

describe('useLedgerItemActions', () => {
  // the bootstrap store needs a component context (useI18n), so the composable runs in one
  const setup = async (legalType?: CorpTypeCd) => {
    let actions!: ReturnType<typeof useLedgerItemActions>
    await mountSuspended(defineComponent({
      setup() {
        if (legalType) {
          useBusinessStore().business = { identifier, legalType } as BusinessData
        }
        actions = useLedgerItemActions()
        return () => null
      }
    }))
    return actions
  }

  const menuItem = (items: ReturnType<ReturnType<typeof useLedgerItemActions>['getItemActions']>, testId: string) =>
    items.find(item => item['data-testid'] === testId)!

  /** Opens the correction modal from the filing's drop-down and returns its `start`. */
  const openCorrection = async (item: BusinessLedgerItem, legalType = CorpTypeCd.BENEFIT_COMPANY) => {
    const { getItemActions } = await setup(legalType)
    menuItem(getItemActions(item), 'ledger-action-correction').onSelect!(new Event('select'))
    const [component, props] = mockOpenModal.mock.calls[0]!
    expect(component).toBe(ModalCorrection)
    return (props as { start: (type: CorrectionType) => Promise<unknown> }).start
  }

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    mockFlags.value = {
      [LDFlag.EnableWithdrawalAction]: true,
      [LDFlag.SupportedArCorrectionEntities]: 'CP'
    }
    mockCan.mockReturnValue(true)
    mockIsVisible.mockReturnValue(true)
    mockIsManagedInColin.value = false
    mockCreateDraftFiling.mockResolvedValue(draftId)
    mockPostFilingComment.mockResolvedValue({ comment: { comment: 'new detail' } })
    mockDetailComments.value = []
    useBusinessPermissionsStore().authorizedActions = Object.values(AuthorizedAction)
  })

  describe('getItemActions', () => {
    it('lists each action with its label, icon, test id and state', async () => {
      const { getItemActions } = await setup(CorpTypeCd.BENEFIT_COMPANY)

      expect(getItemActions(filing()).map(({ disabled, icon, label, ...item }) =>
        [item['data-testid'], label, icon, disabled])).toEqual([
        ['ledger-action-correction', 'File a Correction', 'i-mdi-file-document-edit-outline', false],
        ['ledger-action-detail', 'Add Detail', 'i-mdi-comment-plus', false],
        ['ledger-action-withdrawal', 'File a Withdrawal', 'i-mdi-undo', true]
      ])
    })

    it('none for a business managed in COLIN', async () => {
      mockIsManagedInColin.value = true
      const { getItemActions } = await setup(CorpTypeCd.BENEFIT_COMPANY)

      expect(getItemActions(filing())).toEqual([])
    })

    it('none when the user can do none of them', async () => {
      useBusinessPermissionsStore().authorizedActions = []
      mockCan.mockReturnValue(false)
      const { getItemActions } = await setup(CorpTypeCd.BENEFIT_COMPANY)

      expect(getItemActions(filing())).toEqual([])
    })

    it('the correction follows the supported filings config flag', async () => {
      const dissolution = filing({ filingSubType: FilingSubType.DISSOLUTION_VOLUNTARY, name: FilingType.DISSOLUTION })
      const { getItemActions } = await setup(CorpTypeCd.BENEFIT_COMPANY)

      expect(menuItem(getItemActions(dissolution), 'ledger-action-correction').disabled).toBe(true)

      mockFlags.value = {
        ...mockFlags.value,
        [LDFlag.SupportedFilingsConfig]: { dissolution: { voluntary: { correction: 'modern', filing: 'legacy' } } }
      }
      expect(menuItem(getItemActions(dissolution), 'ledger-action-correction').disabled).toBe(false)
    })

    it.each([
      [CorpTypeCd.COOP, false],
      [CorpTypeCd.BENEFIT_COMPANY, true]
    ])('annual report correction for %s: disabled %s', async (legalType, disabled) => {
      const { getItemActions } = await setup(legalType)

      const items = getItemActions(filing({ name: FilingType.ANNUAL_REPORT }))

      expect(menuItem(items, 'ledger-action-correction').disabled).toBe(disabled)
    })

    it('no add detail on a temporary registration', async () => {
      const { canAddDetail, getItemActions } = await setup()

      const items = getItemActions(futureEffective())
      expect(items.length).toBeGreaterThan(0)
      expect(items.find(item => item['data-testid'] === 'ledger-action-detail')).toBeUndefined()
      expect(canAddDetail.value).toBe(false)
    })

    it('withdrawal needs its flag', async () => {
      const { getItemActions } = await setup(CorpTypeCd.BENEFIT_COMPANY)

      expect(menuItem(getItemActions(futureEffective()), 'ledger-action-withdrawal').disabled).toBe(false)
      mockFlags.value = { ...mockFlags.value, [LDFlag.EnableWithdrawalAction]: false }
      expect(menuItem(getItemActions(futureEffective()), 'ledger-action-withdrawal').disabled).toBe(true)
    })
  })

  describe('correction', () => {
    it('starts a draft correcting the filing, then opens it in the legacy edit app', async () => {
      const start = await openCorrection(filing())

      await start(CorrectionType.STAFF)

      expect(mockCreateDraftFiling).toHaveBeenCalledWith(
        { identifier, legalType: CorpTypeCd.BENEFIT_COMPANY },
        FilingType.CORRECTION,
        {
          comment: '',
          correctedFilingDate: '2021-10-21',
          correctedFilingId: 112985,
          correctedFilingSubType: undefined,
          correctedFilingType: FilingType.CHANGE_OF_DIRECTORS,
          type: CorrectionType.STAFF
        }
      )
      expect(mockGoToFiling).toHaveBeenCalledWith('correction', { filingId: draftId, isMigrated: false })
    })

    it('the date corrected falls back to the submitted date', async () => {
      const submittedDate = 'Mon, 01 Mar 2021 20:00:00 GMT'
      const start = await openCorrection(filing({ paymentDate: undefined, submittedDate }))

      await start(CorrectionType.CLIENT)

      expect(mockCreateDraftFiling.mock.calls[0]![2]).toMatchObject({ correctedFilingDate: '2021-03-01' })
    })

    describe('modern correction target', () => {
      const dissolution = filing({ filingSubType: FilingSubType.DISSOLUTION_VOLUNTARY, name: FilingType.DISSOLUTION })

      beforeEach(() => {
        mockFlags.value = {
          ...mockFlags.value,
          [LDFlag.SupportedFilingsConfig]: { dissolution: { voluntary: { correction: 'modern', filing: 'legacy' } } }
        }
      })

      it('a base company goes to the migrated correction', async () => {
        const start = await openCorrection(dissolution)

        await start(CorrectionType.CLIENT)

        expect(mockCreateDraftFiling.mock.calls[0]![2]).toMatchObject({
          correctedFilingSubType: FilingSubType.DISSOLUTION_VOLUNTARY,
          correctedFilingType: FilingType.DISSOLUTION
        })
        expect(mockGoToFiling).toHaveBeenCalledWith('correction', { filingId: draftId, isMigrated: true })
      })

      it('any other business stays in the edit app', async () => {
        const start = await openCorrection(dissolution, CorpTypeCd.COOP)

        await start(CorrectionType.CLIENT)

        expect(mockGoToFiling).toHaveBeenCalledWith('correction', { filingId: draftId, isMigrated: false })
      })
    })

    it('a correction of a correction goes where corrections are filed', async () => {
      mockFlags.value = {
        ...mockFlags.value,
        [LDFlag.SupportedFilingsConfig]: { correction: { correction: 'legacy', filing: 'modern' } }
      }
      const start = await openCorrection(filing({ name: FilingType.CORRECTION }))

      await start(CorrectionType.CLIENT)

      expect(mockGoToFiling).toHaveBeenCalledWith('correction', { filingId: draftId, isMigrated: true })
    })

    it('a failed draft is passed to the modal and goes nowhere', async () => {
      mockCreateDraftFiling.mockRejectedValue(new Error('500'))
      const start = await openCorrection(filing())

      await expect(start(CorrectionType.CLIENT)).rejects.toThrow('500')
      expect(mockGoToFiling).not.toHaveBeenCalled()
    })
  })

  describe('add detail', () => {
    it('offered for a business, not for one managed in COLIN', async () => {
      const { canAddDetail } = await setup(CorpTypeCd.BENEFIT_COMPANY)
      expect(canAddDetail.value).toBe(true)

      mockIsManagedInColin.value = true
      expect(canAddDetail.value).toBe(false)
    })

    const comments = [
      { comment: 'later detail', timestamp: '2026-02-01T00:00:00+00:00' },
      { comment: 'earlier detail', timestamp: '2026-01-01T00:00:00+00:00' }
    ] as BusinessComment[]

    const openComment = async () => {
      mockDetailComments.value = comments
      const { addDetail } = await setup(CorpTypeCd.BENEFIT_COMPANY)
      const done = addDetail(filing())
      await vi.waitFor(() => expect(mockOpenModal).toHaveBeenCalled())
      const [component, props] = mockOpenModal.mock.calls[0]!
      return { component, done, props: props as { comments: BusinessComment[], save: (c: string) => Promise<unknown> } }
    }

    it('opens the comment panel with the filing\'s detail comments', async () => {
      mockOpenModal.mockResolvedValue(false)
      const { component, done, props } = await openComment()

      expect(mockLoadComments).toHaveBeenCalled()
      expect(component).toBe(ModalComment)
      expect(props.comments.map(item => item.comment)).toEqual(['later detail', 'earlier detail'])
      await done
      expect(mockAddComment).not.toHaveBeenCalled()
    })

    it('saves to the filing and adds the saved comment to the item', async () => {
      mockOpenModal.mockResolvedValue(true)
      const { done, props } = await openComment()

      await props.save('new detail')
      expect(mockPostFilingComment).toHaveBeenCalledWith(identifier, 112985, 'new detail')
      expect(mockAddComment).toHaveBeenCalledWith({ comment: 'new detail' })
      await done
    })

    it('the drop-down item opens the same panel', async () => {
      mockOpenModal.mockResolvedValue(false)
      const { getItemActions } = await setup(CorpTypeCd.BENEFIT_COMPANY)

      menuItem(getItemActions(filing()), 'ledger-action-detail').onSelect!(new Event('select'))

      await vi.waitFor(() => expect(mockOpenModal).toHaveBeenCalledWith(ModalComment, expect.anything()))
    })

    it('nothing without a business', async () => {
      const { addDetail } = await setup()

      await addDetail(filing())

      expect(mockOpenModal).not.toHaveBeenCalled()
    })
  })

  describe('withdrawal', () => {
    it('goes to the notice of withdrawal for the filing', async () => {
      const { getItemActions } = await setup(CorpTypeCd.BENEFIT_COMPANY)

      menuItem(getItemActions(futureEffective()), 'ledger-action-withdrawal').onSelect!(new Event('select'))

      expect(mockGoToFiling).toHaveBeenCalledWith('noticeOfWithdrawal', { filingId: 112985 })
    })

    it('a temporary registration withdraws under its own identifier', async () => {
      const { getItemActions } = await setup()
      useBusinessBootstrapStore().bootstrapFiling = {
        filing: { business: { identifier: tempIdentifier }, header: {} }
      } as FilingGetByIdResponse<BootstrapFiling>

      menuItem(getItemActions(futureEffective()), 'ledger-action-withdrawal').onSelect!(new Event('select'))

      expect(mockGoToFiling)
        .toHaveBeenCalledWith('noticeOfWithdrawal', { filingId: 112985, identifier: tempIdentifier })
    })
  })

  it.each([
    [FilingType.CONSENT_CONTINUATION_OUT, 'continuationOut', 'Continue Out'],
    [FilingType.CONSENT_AMALGAMATION_OUT, 'amalgamationOut', 'Amalgamate Out']
  ] as const)('%s: %s goes to its filing with the consent filing id', async (name, action, label) => {
    const { getItemActions } = await setup(CorpTypeCd.BENEFIT_COMPANY)

    const item = menuItem(getItemActions(filing({ filingId: 777, name })), `ledger-action-${action}`)
    item.onSelect!(new Event('select'))

    expect(item.label).toBe(label)
    expect(mockGoToFiling).toHaveBeenCalledWith(action, { filingId: 777 })
  })
})
