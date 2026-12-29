import { test, expect } from '@playwright/test'
import { ActionType } from '#business/app/enums/action-type'
import { LiquidatorAppointmentMethod } from '#business/app/enums/liquidator-appointment-method'
import { LiquidateType } from '#business/app/enums/liquidate-type'
import { RoleType } from '#business/app/enums/role-type'
import type { ApiAddress } from '#business/app/interfaces/address'
import { fillOutAddress, fillOutNewRelationship, selectDone } from '#business/tests/e2e/test-utils'
import { getBusinessMock, getPartiesMock, getBusinessAddressesMock, mockCommonApiCallsForFiling } from '#test-mocks'
import { navigateToManageLiquidatorsPage } from '../../test-utils'
import { isEqualOmit } from '#business/app/utils/is-equal-omit'

const identifier = 'BC1234567'
const address = {
  streetAddress: 'street',
  streetAddressAdditional: '',
  addressCity: 'city',
  addressCountry: 'CA',
  addressRegion: 'BC',
  deliveryInstructions: '',
  postalCode: 'V1N 4H8'
}
const newLiquidator = {
  actions: [ActionType.ADDED],
  entity: {
    alternateName: '',
    businessName: '',
    familyName: 'last name',
    givenName: 'first name',
    identifier: '',
    middleInitial: ''
  },
  deliveryAddress: address,
  mailingAddress: address,
  roles: [{
    roleType: RoleType.LIQUIDATOR,
    appointmentDate: '2025-12-29',
    meta: { appointmentMethod: LiquidatorAppointmentMethod.COMPANY }
  }]
}
const newCourtAppointedLiquidator = {
  ...newLiquidator,
  roles: [{
    roleType: RoleType.LIQUIDATOR,
    appointmentDate: '2025-12-29',
    meta: { appointmentMethod: LiquidatorAppointmentMethod.COURT, courtOrderNumber: 'S-12345' }
  }]
}

test.describe('Manage Liquidators - Submission', () => {
  test.beforeEach(async ({ page }) => {
    // noon Pacific: getToday() is Pacific based, and UTC midnight is still the previous day there
    await page.clock.setFixedTime(new Date('2025-12-30T12:00:00-08:00'))

    await mockCommonApiCallsForFiling(
      page,
      identifier,
      getPartiesMock([
        { index: 0, key: 'roleType', value: 'Liquidator' },
        { index: 1, key: 'roleType', value: 'Liquidator' },
        { index: 2, key: 'roleType', value: 'Liquidator' }
      ]),
      undefined,
      getBusinessAddressesMock()
    )
  })

  test.describe('Happy paths', () => {
    test('intentToLiquidate', async ({ page }) => {
      page.route(`**/api/v2/businesses/${identifier}/addresses`, async (route) => {
        await route.fulfill({ json: {} })
      })
      await navigateToManageLiquidatorsPage(page, LiquidateType.INTENT)
      await page.waitForLoadState('networkidle')
      const innerPayload: LiquidatorPayload = {
        relationships: [newCourtAppointedLiquidator],
        type: LiquidateType.INTENT,
        offices: {
          liquidationRecordsOffice: {
            mailingAddress: address,
            deliveryAddress: address
          }
        },
        changeOfLiquidatorsDate: '2025-12-30'
      }

      const addButton = page.getByRole('button', { name: 'Add Liquidator' })
      await expect(addButton).toBeVisible()
      await addButton.click()
      await fillOutNewRelationship(page, newCourtAppointedLiquidator)
      const officeParent = page.getByTestId('records-office-section')
      await officeParent.getByRole('button', { name: 'Add Liquidation Records Office' }).click()
      await fillOutAddress(page, address, 'mailing', true, officeParent)
      await officeParent.getByRole('button', { name: 'Done' }).click()
      const staffNoFeeRadio = page.getByRole('radio', { name: 'No Fee' })
      await expect(staffNoFeeRadio).toBeVisible()
      await staffNoFeeRadio.click()

      const submitBtn = page.getByRole('button', { name: 'File Now' })
      await expect(submitBtn).toBeVisible()
      const submitRequest = page.waitForRequest(`**/businesses/${identifier}/filings`, { timeout: 10000 })
      await submitBtn.click()
      const request = await submitRequest
      const requestBody = request.postDataJSON() as FilingSubmissionBody<ChangeOfLiquidators>
      expect(requestBody.filing.changeOfLiquidators).toEqual(innerPayload)
    })

    const appointTestCases = [
      {
        testName: 'not in liquidation',
        inLiquidation: false
      },
      {
        testName: 'already in liquidation',
        inLiquidation: true
      }
    ]
    appointTestCases.forEach(({ testName, inLiquidation }) => {
      test(`appointLiquidator - ${testName}`, async ({ page }) => {
        if (inLiquidation) {
          // override business mock for to return inLiquidation
          page.route(`**/api/v2/businesses/${identifier}`, async (route) => {
            await route.fulfill({
              json: getBusinessMock([{ key: 'identifier', value: identifier }, { key: 'inLiquidation', value: true }])
            })
          })
        } else {
          // override business address mock to empty
          page.route(`**/api/v2/businesses/${identifier}/addresses`, async (route) => {
            await route.fulfill({ json: {} })
          })
        }
        await navigateToManageLiquidatorsPage(page, LiquidateType.APPOINT)
        await page.waitForLoadState('networkidle')
        const innerPayload: LiquidatorPayload = {
          relationships: [newLiquidator],
          type: LiquidateType.APPOINT,
          changeOfLiquidatorsDate: '2025-12-30'
        }
        if (!inLiquidation) {
          innerPayload.offices = {
            liquidationRecordsOffice: {
              mailingAddress: address,
              deliveryAddress: address
            }
          }
        }

        const addButton = page.getByRole('button', { name: 'Add Liquidator' })
        await expect(addButton).toBeVisible()
        await addButton.click()
        await fillOutNewRelationship(page, newLiquidator)
        if (!inLiquidation) {
          const officeParent = page.getByTestId('records-office-section')
          await officeParent.getByRole('button', { name: 'Add Liquidation Records Office' }).click()
          await fillOutAddress(page, address, 'mailing', true, officeParent)
          await officeParent.getByRole('button', { name: 'Done' }).click()
        }
        const staffNoFeeRadio = page.getByRole('radio', { name: 'No Fee' })
        await expect(staffNoFeeRadio).toBeVisible()
        await staffNoFeeRadio.click()

        const submitBtn = page.getByRole('button', { name: 'File Now' })
        await expect(submitBtn).toBeVisible()
        const submitRequest = page.waitForRequest(`**/businesses/${identifier}/filings`, { timeout: 10000 })
        await submitBtn.click()
        const request = await submitRequest
        const requestBody = request.postDataJSON() as FilingSubmissionBody<ChangeOfLiquidators>
        expect(requestBody.filing.changeOfLiquidators).toEqual(innerPayload)
      })
    })

    test('ceaseLiquidator', async ({ page }) => {
      await navigateToManageLiquidatorsPage(page, LiquidateType.CEASE)
      await page.waitForLoadState('networkidle')
      const existingLiquidator = page.getByRole('table').locator('tbody').getByRole('row').first()
      await expect(existingLiquidator).toBeVisible()
      const removeBtn = existingLiquidator.getByRole('button', { name: 'Delete' })
      await expect(removeBtn).toBeVisible()
      await removeBtn.click()
      const staffNoFeeRadio = page.getByRole('radio', { name: 'No Fee' })
      await expect(staffNoFeeRadio).toBeVisible()
      await staffNoFeeRadio.click()

      const submitBtn = page.getByRole('button', { name: 'File Now' })
      await expect(submitBtn).toBeVisible()
      const submitRequest = page.waitForRequest(`**/businesses/${identifier}/filings`, { timeout: 10000 })
      await submitBtn.click()
      const request = await submitRequest
      const requestBody = request.postDataJSON() as FilingSubmissionBody<ChangeOfLiquidators>
      expect(requestBody.filing.changeOfLiquidators.type).toBe(LiquidateType.CEASE)
      expect(requestBody.filing.changeOfLiquidators.relationships!.length).toBe(1)
      expect(requestBody.filing.changeOfLiquidators.relationships![0]!.actions).toEqual([ActionType.REMOVED])
      expect(requestBody.filing.changeOfLiquidators.relationships![0]!.roles.length).toBe(1)
      expect(requestBody.filing.changeOfLiquidators.relationships![0]!.roles[0]!.cessationDate).toBeDefined()
    })

    test.describe('changeAddressLiquidator', () => {
      test('change address of a party', async ({ page }) => {
        await navigateToManageLiquidatorsPage(page, LiquidateType.ADDRESS)
        await page.waitForLoadState('networkidle')
        const newAddress: ApiAddress = {
          streetAddress: 'changed street',
          streetAddressAdditional: '',
          addressCity: 'newCity',
          addressCountry: 'CA',
          addressRegion: 'QC',
          deliveryInstructions: '',
          postalCode: 'V1N 4H8'
        }
        const existingLiquidator = page.getByRole('table').locator('tbody').getByRole('row').first()
        await expect(existingLiquidator).toBeVisible()
        const changeBtn = existingLiquidator.getByRole('button', { name: 'Change' })
        await expect(changeBtn).toBeVisible()
        await changeBtn.click()
        const parentLocator = page.getByTestId('party-details-form')
        await fillOutAddress(page, newAddress, 'mailing', true, parentLocator)
        await selectDone(page)
        const staffNoFeeRadio = page.getByRole('radio', { name: 'No Fee' })
        await expect(staffNoFeeRadio).toBeVisible()
        await staffNoFeeRadio.click()

        const submitBtn = page.getByRole('button', { name: 'File Now' })
        await expect(submitBtn).toBeVisible()
        const submitRequest = page.waitForRequest(`**/businesses/${identifier}/filings`, { timeout: 10000 })
        await submitBtn.click()
        const request = await submitRequest
        const requestBody = request.postDataJSON() as FilingSubmissionBody<ChangeOfLiquidators>
        expect(requestBody.filing.changeOfLiquidators.type).toBe(LiquidateType.ADDRESS)
        expect(requestBody.filing.changeOfLiquidators.relationships!.length).toBe(1)
        expect(requestBody.filing.changeOfLiquidators.relationships![0]!.actions).toEqual([ActionType.ADDRESS_CHANGED])
        expect(requestBody.filing.changeOfLiquidators.relationships![0]!.deliveryAddress).toEqual(newAddress)
      })

      test('change address of the liquidation records office', async ({ page }) => {
        await navigateToManageLiquidatorsPage(page, LiquidateType.ADDRESS)
        await page.waitForLoadState('networkidle')
        const newAddress: ApiAddress = {
          streetAddress: 'changed street',
          streetAddressAdditional: '',
          addressCity: 'newCity',
          addressCountry: 'CA',
          addressRegion: 'BC',
          deliveryInstructions: '',
          postalCode: 'V1N 4H8'
        }

        const existingLiquidator = page.getByRole('table').locator('tbody').getByRole('row').first()
        await expect(existingLiquidator).toContainText('TESTER TESTING', { timeout: 10000 })

        const officeParent = page.getByTestId('records-office-section')
        await officeParent.getByRole('button', { name: 'Change' }).click()
        await fillOutAddress(page, newAddress, 'mailing', true, officeParent)
        await officeParent.getByRole('button', { name: 'Done' }).click()
        const staffNoFeeRadio = page.getByRole('radio', { name: 'No Fee' })
        await expect(staffNoFeeRadio).toBeVisible()
        await staffNoFeeRadio.click()

        const submitBtn = page.getByRole('button', { name: 'File Now' })
        await expect(submitBtn).toBeVisible()
        const submitRequest = page.waitForRequest(`**/businesses/${identifier}/filings`, { timeout: 10000 })
        await submitBtn.click()
        const request = await submitRequest
        const requestBody = request.postDataJSON() as FilingSubmissionBody<ChangeOfLiquidators>
        const col = requestBody.filing.changeOfLiquidators
        const office = col.offices?.liquidationRecordsOffice

        expect(col.type).toBe(LiquidateType.ADDRESS)
        expect(col.relationships).toBeUndefined()

        expect(isEqualOmit(office!.deliveryAddress, newAddress, ['id'])).toBe(true)
        expect(isEqualOmit(office!.mailingAddress, newAddress, ['id'])).toBe(true)
      })
    })

    test('liquidationReport', async ({ page }) => {
      await navigateToManageLiquidatorsPage(page, LiquidateType.REPORT)
      await page.waitForLoadState('networkidle')
      await page.getByTestId('liquidator-info-section').getByRole('checkbox').first().check()
      await page.getByTestId('records-office-section').getByRole('checkbox').first().check()
      await page.getByTestId('form-section-authorization').getByRole('checkbox').check()
      const staffNoFeeRadio = page.getByRole('radio', { name: 'No Fee' })
      await expect(staffNoFeeRadio).toBeVisible()
      await staffNoFeeRadio.click()

      const submitBtn = page.getByRole('button', { name: 'File Now' })
      await expect(submitBtn).toBeVisible()
      const submitRequest = page.waitForRequest(`**/businesses/${identifier}/filings`, { timeout: 10000 })
      await submitBtn.click({ delay: 500 })
      const request = await submitRequest
      const requestBody = request.postDataJSON() as FilingSubmissionBody<ChangeOfLiquidators>
      const col = requestBody.filing.changeOfLiquidators
      expect(col.type).toBe(LiquidateType.REPORT)
      expect(col.changeOfLiquidatorsDate).toBe('2025-12-30')
      expect(col).not.toHaveProperty('offices')
      expect(col).not.toHaveProperty('relationships')
    })

    test('liquidationReport - year from the To Do', async ({ page }) => {
      const networkResponse = page.waitForResponse('*/**/businesses/**/*')
      await page.goto(`./en-CA/manage-liquidators/${identifier}/${LiquidateType.REPORT}?year=2025`)
      await networkResponse
      await expect(page.getByText('1. Liquidator Information').first()).toBeVisible()
      await page.waitForLoadState('networkidle')
      await page.getByTestId('liquidator-info-section').getByRole('checkbox').first().check()
      await page.getByTestId('records-office-section').getByRole('checkbox').first().check()
      await page.getByTestId('form-section-authorization').getByRole('checkbox').check()
      await page.getByRole('radio', { name: 'No Fee' }).click()

      const submitRequest = page.waitForRequest(`**/businesses/${identifier}/filings`, { timeout: 10000 })
      await page.getByRole('button', { name: 'File Now' }).click({ delay: 500 })
      const request = await submitRequest
      const requestBody = request.postDataJSON() as FilingSubmissionBody<ChangeOfLiquidators>
      expect(requestBody.filing.changeOfLiquidators.liquidationReportYear).toBe(2025)
      expect(requestBody.filing.header).toMatchObject({ authorizationReceived: true })
      expect(requestBody.filing.header).not.toHaveProperty('certifiedBy')
    })
  })
})
