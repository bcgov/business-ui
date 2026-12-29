import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { getFakePerson, getFakeAddress } from '#e2e-utils'
import { setActivePinia, createPinia } from 'pinia'

const identifier = 'BC1234567'

const mockFormatFilingPayloadApi = vi.fn()
const mockSaveOrUpdateDraftFiling = vi.fn()
const mockPostFiling = vi.fn()
const mockBusinessService = {
  saveOrUpdateDraftFiling: mockSaveOrUpdateDraftFiling,
  postFiling: mockPostFiling
}
mockNuxtImport('useBusinessService', () => () => mockBusinessService)

const mockInitFiling = vi.fn()
mockNuxtImport('useFiling', original => () => {
  const orig = typeof original === 'function' ? original() : {}
  return {
    ...orig,
    initFiling: mockInitFiling,
    formatFilingPayloadApi: mockFormatFilingPayloadApi
  }
})

const mockBusiness = {
  identifier,
  legalName: 'Test Inc.',
  legalType: 'CC'
}
mockNuxtImport('useBusinessStore', () => () => ({
  business: {
    value: mockBusiness
  },
  businessIdentifier: identifier
}))

function createPartyMock(
  nameData: PartySchema['name'],
  addressData: { delivery: ApiAddress, mailing: ApiAddress },
  actions: ActionType[] = [],
  id: string = ''
) {
  return {
    new: {
      id,
      actions,
      name: nameData,
      roles: [{ roleType: RoleTypeUi.LIQUIDATOR }],
      email: '',
      address: {
        mailingAddress: formatAddressUi(addressData.mailing),
        deliveryAddress: formatAddressUi(addressData.delivery),
        sameAs: false
      },
      isEditing: false
    }
  }
}

const person = getFakePerson()
const mailing = getFakeAddress()
const delivery = getFakeAddress()

describe('useLiquidatorStore', () => {
  let store: ReturnType<typeof useLiquidatorStore>
  let tableState: ReturnType<typeof useManageParties>['tableState']
  let tableOffices: ReturnType<typeof useManageOffices>['tableState']
  let schemaDefault: LiquidatorFormSchema

  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()

    const parties = useManageParties()
    const offices = useManageOffices()

    tableState = parties.tableState
    tableOffices = offices.tableState

    tableState.value = []
    tableOffices.value = []

    store = useLiquidatorStore()

    schemaDefault = getLiquidatorsSchema().parse({})
  })

  it('initializes with the correct default state', () => {
    expect(store.initializing).toBe(false)
    expect(store.formState).toEqual(schemaDefault)
  })

  describe('init(businessId, draftId?)', () => {
    const partiesResponse = {
      data: [
        createPartyMock(
          {
            partyType: PartyType.PERSON,
            firstName: person.givenName,
            middleName: person.middleInitial,
            lastName: person.familyName,
            businessName: '',
            preferredName: '',
            hasPreferredName: false
          },
          { delivery, mailing },
          [ActionType.ADDED]
        )
      ]
    }

    const addressesResponse = {
      liquidationRecordsOffice: {
        mailingAddress: {
          ...formatAddressUi(getFakeAddress())
        },
        deliveryAddress: {
          ...formatAddressUi(getFakeAddress())
        },
        sameAs: false
      }
    }

    describe('when starting a new filing (no draftId)', () => {
      it('should set table state from parties response and init formState defaults', async () => {
        mockInitFiling.mockResolvedValue({
          draftFiling: undefined,
          parties: partiesResponse.data
        })

        await store.init(identifier, LiquidateType.INTENT)

        expect(store.initializing).toBe(false)

        expect(tableState.value).toEqual(partiesResponse.data)
        expect(store.formState).toEqual(schemaDefault)
      })

      it('should init records office when filing type = address change', async () => {
        mockInitFiling.mockResolvedValue({
          draftFiling: undefined,
          parties: partiesResponse.data,
          addresses: addressesResponse
        })

        await store.init(identifier, LiquidateType.ADDRESS)

        expect(store.initializing).toBe(false)

        expect(tableState.value).toEqual(partiesResponse.data)
      })

      it('should set empty table when API returns no parties', async () => {
        mockInitFiling.mockResolvedValue({
          draftFiling: undefined,
          parties: []
        })

        await store.init(identifier, LiquidateType.INTENT)
        expect(tableState.value).toEqual([])
      })
    })

    describe('when loading a draft filing', () => {
      const draftId = 'draft123'

      it('should populate form and table from draft filing', async () => {
        const draft = {
          filing: {
            changeOfLiquidators: {
              type: LiquidateType.INTENT,
              relationships: partiesResponse.data.map(item => formatRelationshipApi(item.new)),
              courtOrder: {
                fileNumber: 'CO-1',
                hasPlanOfArrangement: true
              }
            },
            header: {
              accountId: 123,
              staffPaymentOption: StaffPaymentOption.BCOL,
              bcolAccountNumber: '12345',
              routingSlipNumber: '',
              datNumber: '',
              folioNumber: 'test-folio',
              priority: true
            }
          }
        }

        mockInitFiling.mockResolvedValue({
          draftFiling: draft,
          parties: partiesResponse.data
        })

        await store.init(identifier, LiquidateType.INTENT, draftId)

        expect(store.formState.courtOrder).toMatchObject({
          courtOrderNumber: draft.filing.changeOfLiquidators.courtOrder!.fileNumber,
          hasPoa: draft.filing.changeOfLiquidators.courtOrder!.hasPlanOfArrangement
        })

        expect(store.formState.staffPayment).toMatchObject({
          bcolAccountNumber: draft.filing.header.bcolAccountNumber,
          folioNumber: draft.filing.header.folioNumber,
          isPriority: draft.filing.header.priority,
          option: draft.filing.header.staffPaymentOption
        })

        expect(tableState.value).toEqual(partiesResponse.data)
        expect(store.initializing).toBe(false)
      })

      it('falls back to parties when draft has no filing data', async () => {
        mockInitFiling.mockResolvedValue({
          draftFiling: {},
          parties: partiesResponse.data
        })

        await store.init(identifier, LiquidateType.INTENT, draftId)
        expect(tableState.value).toEqual(partiesResponse.data)
      })
    })
  })

  describe('submit', () => {
    it.each([
      {
        isSubmission: false,
        draftId: undefined,
        expectedMethod: 'saveOrUpdateDraftFiling',
        desc: 'should create a fresh draft'
      },
      {
        isSubmission: false,
        draftId: 'draft-123',
        expectedMethod: 'saveOrUpdateDraftFiling',
        desc: 'should update an existing draft'
      },
      {
        isSubmission: true,
        draftId: 'draft-123',
        expectedMethod: 'saveOrUpdateDraftFiling',
        desc: 'should submit draft as final filing'
      },
      {
        isSubmission: true,
        draftId: undefined,
        expectedMethod: 'postFiling',
        desc: 'should submit filing without draft'
      }
    ])('$desc (isSubmission: $isSubmission, hasDraft: $draftId)', async (
      { isSubmission, draftId, expectedMethod }
    ) => {
      if (draftId) {
        store.draftFilingState = {
          filing: { header: { filingId: draftId } }
        } as unknown as LiquidatorDraftState
      } else {
        store.draftFilingState = {} as LiquidatorDraftState
      }

      mockFormatFilingPayloadApi.mockReturnValue({ filing: {} })
      mockSaveOrUpdateDraftFiling.mockResolvedValue({ filing: { header: { filingId: 'new-id' } } })
      mockPostFiling.mockResolvedValue({ filing: { header: { filingId: 'final-id' } } })

      await store.submit(isSubmission)

      if (expectedMethod === 'saveOrUpdateDraftFiling') {
        expect(mockSaveOrUpdateDraftFiling).toHaveBeenCalledWith(
          identifier,
          expect.any(Object),
          isSubmission,
          draftId
        )
        expect(mockPostFiling).not.toHaveBeenCalled()
        expect(useUrlSearchParams().draft).toBe('new-id')
      } else {
        expect(mockPostFiling).toHaveBeenCalledWith(
          identifier,
          expect.any(Object)
        )
        expect(mockSaveOrUpdateDraftFiling).not.toHaveBeenCalled()
      }
    })
  })

  describe('init liquidationReport draft', () => {
    const lrDraft = (lrYear?: number) => ({
      filing: {
        header: {},
        changeOfLiquidators: {
          type: LiquidateType.REPORT,
          ...(lrYear && { liquidationReportYear: lrYear })
        }
      }
    })

    it('takes the report year from a resumed draft', async () => {
      store.lrYear = undefined
      mockInitFiling.mockResolvedValue({ draftFiling: lrDraft(2025), parties: [] })

      await store.init(identifier, LiquidateType.REPORT, 'draft-id')

      expect(store.lrYear).toBe(2025)
    })

    it('keeps the year from the url over the draft', async () => {
      store.lrYear = 2024
      mockInitFiling.mockResolvedValue({ draftFiling: lrDraft(2025), parties: [] })

      await store.init(identifier, LiquidateType.REPORT, 'draft-id')

      expect(store.lrYear).toBe(2024)
    })

    it('has no year when the draft has none', async () => {
      store.lrYear = undefined
      mockInitFiling.mockResolvedValue({ draftFiling: lrDraft(), parties: [] })

      await store.init(identifier, LiquidateType.REPORT, 'draft-id')

      expect(store.lrYear).toBeUndefined()
    })
  })

  describe('submit liquidationReport', () => {
    it('adds the report year and authorization to the payload and removes certifiedBy', async () => {
      store.liquidateSubType = LiquidateType.REPORT
      store.lrYear = 2025
      store.formState.authorization = { isAuthorized: true }
      mockFormatFilingPayloadApi.mockReturnValue({ filing: { header: { certifiedBy: 'Test User' } } })
      mockPostFiling.mockResolvedValue({ filing: { header: { filingId: 'final-id' } } })

      await store.submit(true)

      expect(mockFormatFilingPayloadApi).toHaveBeenCalledWith(
        expect.anything(),
        FilingType.CHANGE_OF_LIQUIDATORS,
        { changeOfLiquidators: expect.objectContaining({ type: LiquidateType.REPORT, liquidationReportYear: 2025 }) },
        expect.objectContaining({ authorizationReceived: true })
      )
      expect(mockPostFiling).toHaveBeenCalledWith(identifier, { filing: { header: {} } })
    })

    it('does not add the report year or authorization to other liquidator filings', async () => {
      store.liquidateSubType = LiquidateType.INTENT
      store.lrYear = 2025
      mockFormatFilingPayloadApi.mockReturnValue({ filing: { header: {} } })
      mockPostFiling.mockResolvedValue({ filing: { header: { filingId: 'final-id' } } })

      await store.submit(true)

      const [, , data, header] = mockFormatFilingPayloadApi.mock.calls[0]!
      expect(data.changeOfLiquidators).not.toHaveProperty('liquidationReportYear')
      expect(header).not.toHaveProperty('authorizationReceived')
    })
  })

  describe('$reset', () => {
    it('restores defaults from schema', () => {
      // mutate form state
      store.formState.courtOrder = { hasPoa: true }
      // @ts-expect-error - partial object
      store.formState.staffPayment = { option: StaffPaymentOption.BCOL }
      // @ts-expect-error - partial object
      store.formState.activeParty = { id: 'X' }
      // @ts-expect-error - partial object
      store.formState.activeOffice = { id: 'X' }

      store.$reset()

      expect(store.formState).toEqual(schemaDefault)
      expect(store.formState.activeParty).toBeUndefined()
      expect(store.formState.activeOffice).toBeUndefined()
    })
  })
})
