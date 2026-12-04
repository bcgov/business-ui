import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia } from 'pinia'
import { missingInfoWarning as missingInfo } from '../test-utils'

const mockReceivers = ref<OrgPerson[]>([])
mockNuxtImport('useDashboardParties', () => () => ({
  isPending: ref(false),
  withRole: (roleType: RoleType) => roleType === RoleType.RECEIVER ? mockReceivers.value : []
}))

const mockTasks = ref<TaskItem[] | undefined>([])
const mockTasksPending = ref(false)
mockNuxtImport('useBusinessQuery', () => () => ({
  tasks: () => ({ data: computed(() => mockTasks.value && { tasks: mockTasks.value }), isPending: mockTasksPending })
}))

const mockCompetentAuthority = ref(false)
mockNuxtImport('useCompetentAuthority', () => () => ({ isCompetentAuthority: mockCompetentAuthority }))

const reviewTask = (kind: 'filing' | 'todo'): TaskItem => ({
  enabled: true,
  order: 1,
  task: { [kind]: { header: { name: FilingType.REVIEW_IMPORTED_DATA, status: FilingStatus.DRAFT } } }
}) as unknown as TaskItem
const officeWarning = missingInfo({ officeType: 'registeredOffice' as OfficeType })

describe('useDashboardAlerts', () => {
  const alertTypes = (business: Partial<BusinessData>) => {
    useBusinessStore().business = {
      goodStanding: true, identifier: 'BC1234567', legalType: CorpTypeCd.BENEFIT_COMPANY, warnings: [], ...business
    } as BusinessData
    return useDashboardAlerts().alerts.value.map(alert => alert.alertType)
  }

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    mockReceivers.value = []
    mockTasks.value = [reviewTask('todo')]
    mockTasksPending.value = false
    mockCompetentAuthority.value = false
    useBusinessPermissionsStore().authorizedActions = Object.values(AuthorizedAction)
  })

  it('has no alerts for a business without any', () => {
    expect(alertTypes({})).toEqual([])
  })

  it('passes the layer alerts through', () => {
    expect(alertTypes({ adminFreeze: true, goodStanding: false }))
      .toEqual([BusinessAlert.FROZEN, BusinessAlert.GOODSTANDING])
  })

  it('adds receivership for a current receiver, after the layer alerts', () => {
    mockReceivers.value = [{ officer: { organizationName: 'RECEIVER INC.' }, roles: [] } as unknown as OrgPerson]

    expect(alertTypes({ adminFreeze: true })).toEqual([BusinessAlert.FROZEN, BusinessAlert.RECEIVERSHIP])
    const receivership = useDashboardAlerts().alerts.value.at(-1)
    expect(receivership?.label).toBe('Receiver/Receiver Manager filed against this company')
    expect(receivership?.showContact).toBe(true)
  })

  describe('missing information, with the review to-do shown', () => {
    it.each([
      ['office address only', [officeWarning], []],
      ['director address only', [missingInfo({ partyId: 1 })], []],
      ['something the to-do does not list', [missingInfo()], [BusinessAlert.MISSINGINFO]],
      ['both kinds', [missingInfo({ partyId: 1 }), missingInfo()], [BusinessAlert.MISSINGINFO]]
    ])('%s', (_case, warnings, expected) => {
      expect(alertTypes({ warnings })).toEqual(expected)
    })

    it('hides it for a started review filing as well', () => {
      mockTasks.value = [reviewTask('filing')]
      expect(alertTypes({ warnings: [officeWarning] })).toEqual([])
    })

    it('waits while the tasks load', () => {
      mockTasks.value = undefined
      mockTasksPending.value = true
      expect(alertTypes({ warnings: [officeWarning] })).toEqual([])
    })
  })

  describe('missing information, without the review to-do', () => {
    it('shows for a Competent Authority account, which has no To Do list', () => {
      mockCompetentAuthority.value = true
      expect(alertTypes({ warnings: [officeWarning] })).toEqual([BusinessAlert.MISSINGINFO])
    })

    it('shows for a user who may not file the review', () => {
      useBusinessPermissionsStore().authorizedActions = []
      expect(alertTypes({ warnings: [officeWarning] })).toEqual([BusinessAlert.MISSINGINFO])
    })

    it('shows when the business has no review task', () => {
      mockTasks.value = []
      expect(alertTypes({ warnings: [officeWarning] })).toEqual([BusinessAlert.MISSINGINFO])
    })

    it('shows when the tasks did not load', () => {
      mockTasks.value = undefined
      expect(alertTypes({ warnings: [officeWarning] })).toEqual([BusinessAlert.MISSINGINFO])
    })
  })
})
