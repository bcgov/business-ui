import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { ModalComment, ModalDissolution } from '#components'
import { mockBusinessApi, mockRtc } from '../setup'

const identifier = 'BC1234567'
const summaryUrl = `${mockRtc.businessApiUrl}${mockRtc.businessApiVersion}/businesses/${identifier}/documents/summary`
const offices = {
  businessOffice: { deliveryAddress: { streetAddress: 'business' } },
  registeredOffice: { deliveryAddress: { streetAddress: 'registered' } }
}
const comments = [
  { comment: { comment: 'first', submitterDisplayName: 'Staff', timestamp: '2026-01-01T00:00:00+00:00' } },
  { comment: { comment: 'second', submitterDisplayName: 'Staff', timestamp: '2026-02-01T00:00:00+00:00' } }
]
const savedComment = { comment: 'new comment', submitterDisplayName: 'Staff', timestamp: '2026-03-01T00:00:00+00:00' }

const mockFlags = ref<Record<string, unknown>>({})
mockNuxtImport('useConnectLaunchDarkly', () => () => ({
  getFeatureFlag: (flag: string) => computed(() => mockFlags.value[flag])
}))

const { mockDownloadFile, mockNavigateTo, mockOpen } = vi.hoisted(() => ({
  mockDownloadFile: vi.fn(),
  mockNavigateTo: vi.fn(),
  mockOpen: vi.fn()
}))
mockNuxtImport('navigateTo', () => mockNavigateTo)
mockNuxtImport('downloadFile', () => mockDownloadFile)
// every overlay records what it was opened with
mockNuxtImport('useOverlay', () => () => ({
  create: (component: unknown) => ({
    open: (props: unknown) => {
      mockOpen(component, props)
      return { result: Promise.resolve(true) }
    }
  })
}))

/** Answers the dashboard's api calls by url. */
function mockApi({ couldFile = [] as ActionFiling[], failSummary = false } = {}) {
  mockBusinessApi.mockImplementation((url: string, options?: { baseURL?: string, method?: string }) => {
    if (options?.baseURL === summaryUrl) {
      return failSummary ? Promise.reject(new Error('summary')) : Promise.resolve(new Blob(['pdf']))
    }
    if (url.startsWith('businesses/allowable/')) {
      return Promise.resolve({ couldFile: { filing: { filingTypes: couldFile } } })
    }
    if (url === `businesses/${identifier}/comments`) {
      return Promise.resolve(options?.method === 'POST' ? { comment: savedComment } : { comments })
    }
    if (url === `businesses/${identifier}/addresses`) {
      return Promise.resolve(offices)
    }
    if (url === `businesses/${identifier}/filings` && options?.method === 'POST') {
      return Promise.resolve({ filing: { header: { filingId: 42 } } })
    }
    return Promise.resolve({})
  })
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ApiCall = [string, { body?: any, method?: string, query?: unknown } | undefined]

const apiCalls = (url: string, method?: string) => (mockBusinessApi.mock.calls as ApiCall[])
  .filter(([callUrl, options]) => callUrl === url && options?.method === method)

describe('useTombstoneActions', () => {
  const setup = async (
    business: Partial<BusinessData> = {},
    permissions: AuthorizedAction[] = [AuthorizedAction.STAFF_COMMENTS]
  ) => {
    let actions!: ReturnType<typeof useTombstoneActions>
    await mountSuspended(defineComponent({
      setup() {
        useBusinessStore().business = {
          allowedActions: { digitalBusinessCard: false, filing: { filingTypes: [] } },
          goodStanding: true,
          identifier,
          legalName: 'TEST LTD.',
          legalType: CorpTypeCd.BENEFIT_COMPANY,
          state: EntityState.ACTIVE,
          ...business
        } as BusinessData
        useBusinessPermissionsStore().authorizedActions = permissions
        actions = useTombstoneActions()
        return () => null
      }
    }))
    await flushPromises()
    return actions
  }

  const openedWith = (component: unknown) =>
    mockOpen.mock.calls.findLast(([opened]) => opened === component)?.[1]

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    useConnectAccountStore().currentAccount = { id: 123 } as ConnectAccount
    mockRtc.businessCreateUrl = 'http://create/'
    mockRtc.businessCorpsUrl = 'http://corps/'
    mockFlags.value = {}
    mockApi()
  })

  describe('staff comments', () => {
    it('fetches and offers the comments to staff, newest first', async () => {
      const actions = await setup()

      expect(actions.hasComments.value).toBe(true)
      expect(actions.comments.value).toEqual([comments[1]!.comment, comments[0]!.comment])
    })

    it('never calls /comments without STAFF_COMMENTS', async () => {
      const actions = await setup({}, [])

      expect(actions.hasComments.value).toBe(false)
      expect(apiCalls(`businesses/${identifier}/comments`)).toHaveLength(0)
    })

    it('saves through the business comments endpoint and lists the saved comment first, with no refetch', async () => {
      const actions = await setup()
      await actions.openComments()
      await flushPromises()

      const { save } = openedWith(ModalComment) as { save: (comment: string) => Promise<unknown> }
      await save('new comment')

      expect(apiCalls(`businesses/${identifier}/comments`, 'POST')[0]?.[1])
        .toMatchObject({ body: { comment: { businessId: identifier, comment: 'new comment' } } })
      expect(apiCalls(`businesses/${identifier}/comments`)).toHaveLength(1)
      expect(actions.comments.value?.map(item => item.comment)).toEqual(['new comment', 'second', 'first'])
    })
  })

  describe('links', () => {
    it('a business managed in COLIN only gets the COLIN link', async () => {
      mockFlags.value = {
        [LDFlag.BusinessesToManageInColin]: identifier,
        [LDFlag.EnableViewAccess]: true,
        [LDFlag.SupportedBusinessSummaryEntities]: 'BEN'
      }

      const actions = await setup()

      expect(actions.hasColinLink.value).toBe(true)
      expect(actions.hasComments.value).toBe(false)
      expect(actions.hasBusinessInfo.value).toBe(false)
      expect(actions.hasSummary.value).toBe(false)
      expect(actions.menu.value).toEqual([])
    })

    it('a historical business has no business information link', async () => {
      const actions = await setup({ state: EntityState.HISTORICAL })

      expect(actions.hasColinLink.value).toBe(false)
      expect(actions.hasBusinessInfo.value).toBe(false)
    })

    it.each([
      ['supported and enabled', 'BEN', 'BEN', true, true],
      ['supported, not enabled yet', 'BEN', 'SP', true, false],
      ['not supported', 'SP', 'BEN', false, true]
    ])('business summary %s', async (_case, supported, enabled, hasSummary, isEnabled) => {
      mockFlags.value = {
        [LDFlag.EnabledBusinessSummaryEntities]: enabled,
        [LDFlag.SupportedBusinessSummaryEntities]: supported
      }

      const actions = await setup()

      expect(actions.hasSummary.value).toBe(hasSummary)
      expect(actions.isSummaryEnabled.value).toBe(isEnabled)
    })

    it('downloads the business summary', async () => {
      const actions = await setup()

      await actions.downloadSummary()

      expect(mockDownloadFile).toHaveBeenCalledWith(expect.any(Blob), `${identifier} Summary - ${getToday()}.pdf`)
    })

    it('shows the download error when the summary cannot be fetched', async () => {
      mockApi({ failSummary: true })
      const actions = await setup()

      await actions.downloadSummary()

      expect(mockDownloadFile).not.toHaveBeenCalled()
      expect(mockOpen).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ i18nPrefix: 'modal.error.documentDownload' })
      )
    })
  })

  describe('dissolution', () => {
    const openDissolution = async (business: Partial<BusinessData>, permissions: AuthorizedAction[] = []) => {
      mockFlags.value = { [LDFlag.SupportedDissolutionEntities]: 'BEN SP' }
      const actions = await setup(business, permissions)
      const dissolve = actions.menu.value.flat().find(item => item.name === 'voluntaryDissolution')
      dissolve?.onSelect?.(new Event('select'))
      return openedWith(ModalDissolution) as { confirm: () => Promise<unknown>, notInGoodStanding: boolean }
    }

    const filings: ActionFiling[] = [{ name: FilingType.DISSOLUTION, type: FilingSubType.DISSOLUTION_VOLUNTARY }]
    const allowed = (legalType: CorpTypeCd, goodStanding = true): Partial<BusinessData> => ({
      allowedActions: { filing: { filingTypes: filings } } as unknown as AllowedActions,
      goodStanding,
      legalType
    })

    beforeEach(() => {
      mockApi({ couldFile: filings })
    })

    it.each([
      ['in good standing', true, [], false],
      ['not in good standing', false, [], true],
      ['not in good standing, staff may override', false, [AuthorizedAction.OVERRIDE_NIGS], false]
    ])('%s', async (_case, goodStanding, extra, notInGoodStanding) => {
      const modal = await openDissolution(
        allowed(CorpTypeCd.BENEFIT_COMPANY, goodStanding),
        [AuthorizedAction.VOLUNTARY_DISSOLUTION_FILING, ...extra as AuthorizedAction[]]
      )

      expect(modal.notInGoodStanding).toBe(notInGoodStanding)
    })

    it.each([
      [CorpTypeCd.BENEFIT_COMPANY, 'registered', 'dissolution-define-dissolution'],
      [CorpTypeCd.SOLE_PROP, 'business', 'define-dissolution']
    ])('%s: saves a draft with the %s office, then opens it', async (legalType, office, page) => {
      const modal = await openDissolution(allowed(legalType), [AuthorizedAction.VOLUNTARY_DISSOLUTION_FILING])

      await modal.confirm()

      const [, options] = apiCalls(`businesses/${identifier}/filings`, 'POST')[0]!
      expect(options?.query).toEqual({ draft: true })
      expect(options?.body.filing.dissolution).toEqual({
        custodialOffice: { deliveryAddress: { streetAddress: office } },
        dissolutionType: 'voluntary'
      })
      expect(mockNavigateTo).toHaveBeenCalledWith(
        `http://create/${page}?accountid=123&businessid=${identifier}&id=${identifier}`,
        { external: true }
      )
    })

    it('a failed draft rejects, so the dialog shows the error, and does not navigate', async () => {
      const modal = await openDissolution(allowed(CorpTypeCd.BENEFIT_COMPANY), [
        AuthorizedAction.VOLUNTARY_DISSOLUTION_FILING
      ])
      mockBusinessApi.mockImplementation(() => Promise.reject(new Error('draft')))

      await expect(modal.confirm()).rejects.toThrow()
      expect(mockNavigateTo).not.toHaveBeenCalled()
    })
  })

  it('request AGM location change goes to the corps app when migrated', async () => {
    const filings: ActionFiling[] = [{ name: FilingType.AGM_LOCATION_CHANGE }]
    mockApi({ couldFile: filings })
    mockFlags.value = {
      [LDFlag.EnableNewFeature]: 'migrated-agm-location-change',
      [LDFlag.SupportedAgmLocationChgEntities]: 'BEN'
    }

    const actions = await setup(
      { allowedActions: { filing: { filingTypes: filings } } as unknown as AllowedActions },
      [AuthorizedAction.AGM_CHG_LOCATION_FILING]
    )
    const item = actions.menu.value.flat().find(entry => entry.name === 'agmLocationChange')
    item?.onSelect?.(new Event('select'))

    expect(item?.disabled).toBe(false)
    expect(mockNavigateTo).toHaveBeenCalledWith(
      `http://corps/agm-location-change/${identifier}?accountid=123&businessid=${identifier}`,
      { external: true }
    )
  })

  it('request AGM extension goes to the corps app when migrated', async () => {
    const filings: ActionFiling[] = [{ name: FilingType.AGM_EXTENSION }]
    mockApi({ couldFile: filings })
    mockFlags.value = {
      [LDFlag.EnableNewFeature]: 'migrated-agm-extension',
      [LDFlag.SupportedAgmExtensionEntities]: 'BEN'
    }

    const actions = await setup(
      { allowedActions: { filing: { filingTypes: filings } } as unknown as AllowedActions },
      [AuthorizedAction.AGM_EXTENSION_FILING]
    )
    const item = actions.menu.value.flat().find(entry => entry.name === 'agmExtension')
    item?.onSelect?.(new Event('select'))

    expect(item?.disabled).toBe(false)
    expect(mockNavigateTo).toHaveBeenCalledWith(
      `http://corps/agm-extension/${identifier}?accountid=123&businessid=${identifier}`,
      { external: true }
    )
  })
})
