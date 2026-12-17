import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { setActivePinia, createPinia } from 'pinia'
import { FormCorrectionStep1 } from '#components'
import { DateTime } from 'luxon'

mockNuxtImport('useCorrectionHelper', () => () => ({
  hasActiveSubForm: ref(false)
}))

const mockIsCorrectable = vi.fn()
// override on the store itself - spreading it would copy the refs, so state set in a test wouldn't reach the component
mockNuxtImport('useCorrectionStore', original => () =>
  Object.assign(original(), { isCorrectable: mockIsCorrectable })
)

const address = {
  street: '123 Main St',
  streetAdditional: '',
  city: 'Victoria',
  region: 'BC',
  postalCode: 'V8V 1A1',
  country: 'CA',
  locationDescription: ''
}

function getMockParty(roleType: RoleTypeUi, dates: { appointmentDate?: string, cessationDate?: string } = {}) {
  const party = getPartySchema(roleType).parse({
    id: 'party-1',
    name: { partyType: 'person', firstName: 'Jane', middleName: '', lastName: 'Smith', preferredName: '' },
    address: { deliveryAddress: address, mailingAddress: address, sameAs: false },
    email: 'jane@example.com',
    roles: [{
      roleType,
      appointmentDate: '2020-01-01',
      cessationDate: null,
      // the liquidator sub form requires how the liquidator was appointed
      ...(roleType === RoleTypeUi.LIQUIDATOR && { meta: { appointmentMethod: LiquidatorAppointmentMethod.COMPANY } })
    }]
  })
  // set after parsing - the schema requires at least one active role
  Object.assign(party.roles[0]!, dates)
  return party
}

// Mounts the real ManageParties inside the real parent UForm: the sub form reads
// its state from the parent's form state using `modelName`, so a stub can't catch a mismatch.
describe('FormCorrectionStep1 - ManageParties', () => {
  let unmount: (() => void) | undefined

  beforeEach(() => {
    setActivePinia(createPinia())
    clearNuxtState()
  })

  afterEach(() => {
    unmount?.()
    unmount = undefined
  })

  async function mountSection(
    section: CorrectionSection,
    stateKey: string,
    roleType: RoleTypeUi,
    dates: Parameters<typeof getMockParty>[1] = {}
  ) {
    mockIsCorrectable.mockImplementation(s => s === section)
    const party = getMockParty(roleType, dates)
    useManageParties(stateKey).tableState.value = [{ new: party, old: cloneDeep(party) }]

    const wrapper = await mountSuspended(FormCorrectionStep1, {
      global: {
        stubs: {
          ManageYourCompany: true,
          ManageOffices: true,
          ManageShareStructure: true,
          ManageCourtOrders: true,
          ManageAmalgamation: true
        }
      }
    })
    unmount = () => wrapper.unmount()
    const findButton = (label: string) => wrapper.findAll('button').find(b => b.text() === label)!

    if (dates.cessationDate) {
      await wrapper.find('[data-testid="parties-tab-ceased"]').trigger('click')
      await flushPromises()
    }
    await findButton('Correct').trigger('click')
    await flushPromises()
    return { wrapper, findButton }
  }

  it.each([
    [CorrectionSection.DIRECTORS, 'manage-directors', RoleTypeUi.DIRECTOR],
    [CorrectionSection.RECEIVERS, 'manage-receivers', RoleTypeUi.RECEIVER],
    [CorrectionSection.LIQUIDATORS, 'manage-liquidators', RoleTypeUi.LIQUIDATOR],
    [CorrectionSection.CUSTODIANS, 'manage-custodians', RoleTypeUi.CUSTODIAN]
  ])('should apply a valid correction and close the %s sub form on done', async (section, stateKey, roleType) => {
    const { findButton } = await mountSection(section, stateKey, roleType)
    const store = useCorrectionStore()
    expect(store.formState.activeParty).toBeDefined()

    store.formState.activeParty!.address.mailingAddress.city = 'Vancouver'
    await nextTick()
    await findButton('Done').trigger('click')
    await flushPromises()

    expect(store.formState.activeParty).toBeUndefined()
    const row = useManageParties(stateKey).tableState.value[0]!
    expect(row.new.address.mailingAddress.city).toBe('Vancouver')
    expect(row.new.actions).toContain(ActionType.ADDRESS_CHANGED)
  })

  it('should keep the sub form open and show a field error when a value is invalid', async () => {
    const { wrapper, findButton } = await mountSection(
      CorrectionSection.DIRECTORS,
      'manage-directors',
      RoleTypeUi.DIRECTOR
    )
    const store = useCorrectionStore()

    store.formState.activeParty!.address.mailingAddress.city = ''
    await nextTick()
    await findButton('Done').trigger('click')
    await flushPromises()

    expect(store.formState.activeParty).toBeDefined()
    expect(wrapper.text()).toContain('required')
  })

  it('should not allow an active director\'s appointment date to be corrected to a future date', async () => {
    const { wrapper, findButton } = await mountSection(
      CorrectionSection.DIRECTORS,
      'manage-directors',
      RoleTypeUi.DIRECTOR
    )
    const store = useCorrectionStore()
    const tomorrow = toDateStr(DateTime.now().setZone('America/Vancouver').plus({ days: 1 }).toJSDate())

    // the date field keeps its own input state, so enter the date through the date picker
    wrapper.findComponent({ name: 'ConnectInputDatePicker' }).vm.$emit('update:modelValue', tomorrow)
    await flushPromises()
    await findButton('Done').trigger('click')
    await flushPromises()

    expect(store.formState.activeParty).toBeDefined()
    expect(wrapper.text()).toContain('Appointment date cannot be after the original filing date')
    const row = useManageParties('manage-directors').tableState.value[0]!
    expect(row.new.roles[0]!.appointmentDate).toBe('2020-01-01')
  })

  describe('director date limits', () => {
    const beforeFounding = 'Appointment date cannot be before the business founding date (October 29, 2019).'
    const afterFiling = 'Appointment date cannot be after the original filing date (November 3, 2019).'

    async function openDirector(filingType: FilingType, dates?: Parameters<typeof getMockParty>[1]) {
      useBusinessStore().business = {
        // Oct 29 in Pacific time, already Oct 30 in UTC
        foundingDate: '2019-10-30T05:00:00.000000+00:00'
      } as BusinessData
      const store = useCorrectionStore()
      store.correctedFilingType = filingType
      store.correctedFilingDate = '2019-11-03'

      // by default the director was appointed on 2020-01-01, after the original filing
      const { wrapper, findButton } = await mountSection(
        CorrectionSection.DIRECTORS,
        'manage-directors',
        RoleTypeUi.DIRECTOR,
        dates
      )
      const done = async () => {
        await findButton('Done').trigger('click')
        await flushPromises()
        return useManageParties('manage-directors').tableState.value[0]!.new
      }
      // a ceased director has a start (appointment) and an end (cessation) date
      const setDate = async (date: string, index = 0) => {
        wrapper.findAllComponents({ name: 'ConnectInputDatePicker' })[index]!.vm.$emit('update:modelValue', date)
        await flushPromises()
      }
      const setCessationDate = (date: string) => setDate(date, 1)
      return { wrapper, store, findButton, setDate, setCessationDate, done }
    }

    const filingTypes = [
      FilingType.CHANGE_OF_DIRECTORS,
      FilingType.INCORPORATION_APPLICATION,
      FilingType.CONTINUATION_IN,
      FilingType.AMALGAMATION_APPLICATION
    ]

    it.each(filingTypes.flatMap(type => [
      [type, 'the founding date', '2019-10-29'],
      [type, 'a date in between', '2019-11-01'],
      [type, 'the original filing date', '2019-11-03']
    ] as const))('%s: should allow %s', async (type, _, date) => {
      const { store, setDate, done } = await openDirector(type)
      await setDate(date)
      const director = await done()
      expect(store.formState.activeParty).toBeUndefined()
      expect(director.roles[0]!.appointmentDate).toBe(date)
    })

    it.each(filingTypes.flatMap(type => [
      [type, 'before the founding date', '2019-10-28', beforeFounding],
      [type, 'after the original filing date', '2019-11-04', afterFiling]
    ] as const))('%s: should not allow a date %s', async (type, _, date, message) => {
      const { wrapper, store, setDate, done } = await openDirector(type)
      await setDate(date)
      const director = await done()
      expect(store.formState.activeParty).toBeDefined()
      expect(wrapper.text()).toContain(message)
      expect(director.roles[0]!.appointmentDate).toBe('2020-01-01')
    })

    it.each([
      ['before the founding date', '2017-07-12', beforeFounding],
      ['after the original filing date', '2020-01-01', afterFiling]
    ])('should also validate an unchanged appointment date %s', async (_, appointmentDate, message) => {
      const { wrapper, store, done } = await openDirector(FilingType.AMALGAMATION_APPLICATION, { appointmentDate })
      await done()
      expect(store.formState.activeParty).toBeDefined()
      expect(wrapper.text()).toContain(message)
    })

    it.each([
      ['before the founding date', '2019-10-28', beforeFounding],
      ['after the original filing date', '2019-11-04', afterFiling]
    ])('should not allow a new director to be appointed %s', async (_, date, message) => {
      const { wrapper, findButton, setDate, done } = await openDirector(FilingType.CHANGE_OF_DIRECTORS)
      await findButton('Cancel').trigger('click')
      await flushPromises()
      await findButton('Add Director').trigger('click')
      await flushPromises()
      await setDate(date)
      await done()
      expect(wrapper.text()).toContain(message)
      expect(useManageParties('manage-directors').tableState.value).toHaveLength(1)
    })

    describe('future effective filing', () => {
      // filed on Oct 20, effective (and founded) on Oct 29 in Pacific time
      async function openFutureEffective(dates?: Parameters<typeof getMockParty>[1]) {
        const director = await openDirector(FilingType.AMALGAMATION_APPLICATION, dates)
        director.store.correctedFilingDate = '2019-10-20'
        director.store.correctedFiling = {
          filing: { header: { effectiveDate: '2019-10-30T05:00:00.000000+00:00' } }
        } as unknown as typeof director.store.correctedFiling
        await flushPromises()
        return director
      }

      it('should allow an appointment date on the effective date', async () => {
        const { store, setDate, done } = await openFutureEffective()
        await setDate('2019-10-29')
        const director = await done()
        expect(store.formState.activeParty).toBeUndefined()
        expect(director.roles[0]!.appointmentDate).toBe('2019-10-29')
      })

      it('should not allow an appointment date after the effective date', async () => {
        const { wrapper, store, setDate, done } = await openFutureEffective()
        await setDate('2019-10-30')
        await done()
        expect(store.formState.activeParty).toBeDefined()
        expect(wrapper.text()).toContain(
          'Appointment date cannot be after the original filing\'s effective date (October 29, 2019).'
        )
      })

      it.each([
        ['2019-10-29', true],
        ['2019-10-30', false]
      ])('should limit a cessation date to the effective date: %s', async (date, isAllowed) => {
        const { wrapper, store, setCessationDate, done } = await openFutureEffective({
          appointmentDate: '2019-10-29',
          cessationDate: '2020-02-01'
        })
        await setCessationDate(date)
        await done()
        expect(!store.formState.activeParty).toBe(isAllowed)
        expect(wrapper.text().includes(
          'Cessation date cannot be after the original filing\'s effective date (October 29, 2019).'
        )).toBe(!isAllowed)
      })
    })

    it('should use the filing date when the effective date is earlier', async () => {
      const { store, setDate, done } = await openDirector(FilingType.CHANGE_OF_DIRECTORS)
      store.correctedFiling = {
        filing: { header: { effectiveDate: '2019-11-01T07:00:00.000000+00:00' } }
      } as unknown as typeof store.correctedFiling
      await flushPromises()
      await setDate('2019-11-03')
      await done()
      expect(store.formState.activeParty).toBeUndefined()
    })

    // ceased by a later filing
    const ceasedDates = { appointmentDate: '2019-10-30', cessationDate: '2020-02-01' }

    it.each(filingTypes)('%s: should allow a cessation date up to the original filing date', async (type) => {
      const { store, setCessationDate, done } = await openDirector(type, ceasedDates)
      await setCessationDate('2019-11-03')
      const director = await done()
      expect(store.formState.activeParty).toBeUndefined()
      expect(director.roles[0]!.cessationDate).toBe('2019-11-03')
    })

    it.each(filingTypes)('%s: should not allow a cessation date after the original filing date', async (type) => {
      const { wrapper, store, setCessationDate, done } = await openDirector(type, ceasedDates)
      await setCessationDate('2019-11-04')
      const director = await done()
      expect(store.formState.activeParty).toBeDefined()
      expect(wrapper.text()).toContain('Cessation date cannot be after the original filing date (November 3, 2019).')
      expect(director.roles[0]!.cessationDate).toBe('2020-02-01')
    })
  })
})
