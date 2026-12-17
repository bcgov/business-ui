import { test, expect } from '@playwright/test'
import { ActionType } from '#business/app/enums/action-type'
import { ReceiverType } from '#business/app/enums/receiver-type'
import { RoleType } from '#business/app/enums/role-type'
import type { ApiAddress } from '#business/app/interfaces/address'
import type { BusinessEntity } from '#business/app/interfaces/business-relationship'
import { fillOutAddress, fillOutName, fillOutNewRelationship, selectDone } from '#business/tests/e2e/test-utils'
import { mockCommonApiCallsForFiling, getPartiesMock } from '#test-mocks'
import { navigateToManageReceiversPage } from '../../test-utils'

const identifier = 'BC1234567'

test.describe('Manage Receivers - Submission', () => {
  test.beforeEach(async ({ page }) => {
    await mockCommonApiCallsForFiling(
      page,
      identifier,
      getPartiesMock([
        { index: 0, key: 'roleType', value: 'Receiver' },
        { index: 1, key: 'roleType', value: 'Receiver' },
        { index: 2, key: 'roleType', value: 'Receiver' }
      ]),
      undefined,
      undefined
    )
  })

  test.describe('Happy paths', () => {
    test('appointReceiver', async ({ page }) => {
      await navigateToManageReceiversPage(page, ReceiverType.APPOINT)
      await page.waitForLoadState('networkidle')
      const address = {
        streetAddress: 'street',
        streetAddressAdditional: '',
        addressCity: 'city',
        addressCountry: 'CA',
        addressRegion: 'BC',
        deliveryInstructions: '',
        postalCode: 'V1N 4H8'
      }
      const newReceiver = {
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
        roles: [{ roleType: RoleType.RECEIVER }]
      }
      const innerPayload: ReceiverPayload = {
        relationships: [newReceiver],
        type: ReceiverType.APPOINT
      }

      const addButton = page.getByRole('button', { name: 'Add Receiver' })
      await expect(addButton).toBeVisible()
      await addButton.click()
      await fillOutNewRelationship(page, newReceiver)
      const staffNoFeeRadio = page.getByRole('radio', { name: 'No Fee' })
      await expect(staffNoFeeRadio).toBeVisible()
      await staffNoFeeRadio.click()

      const submitBtn = page.getByRole('button', { name: 'File Now' })
      await expect(submitBtn).toBeVisible()
      const submitRequest = page.waitForRequest(`**/businesses/${identifier}/filings`, { timeout: 10000 })
      await submitBtn.click()
      const request = await submitRequest
      const requestBody = request.postDataJSON() as FilingSubmissionBody<{ changeOfReceivers: ReceiverPayload }>
      expect(requestBody.filing.changeOfReceivers).toEqual(innerPayload)
    })

    test('ceaseReceiver', async ({ page }) => {
      await navigateToManageReceiversPage(page, ReceiverType.CEASE)
      await page.waitForLoadState('networkidle')
      const existingReceiver = page.getByRole('table').locator('tbody').getByRole('row').first()
      await expect(existingReceiver).toBeVisible()
      const removeBtn = existingReceiver.getByRole('button', { name: 'Delete' })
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
      const requestBody = request.postDataJSON() as FilingSubmissionBody<{ changeOfReceivers: ReceiverPayload }>
      expect(requestBody.filing.changeOfReceivers.type).toBe(ReceiverType.CEASE)
      expect(requestBody.filing.changeOfReceivers.relationships.length).toBe(1)
      expect(requestBody.filing.changeOfReceivers.relationships[0]?.actions).toEqual([ActionType.REMOVED])
      expect(requestBody.filing.changeOfReceivers.relationships[0]?.roles.length).toBe(1)
      expect(requestBody.filing.changeOfReceivers.relationships[0]?.roles[0]?.cessationDate).toBeDefined()
    })

    test('changeAddressReceiver', async ({ page }) => {
      await navigateToManageReceiversPage(page, ReceiverType.ADDRESS)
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
      const existingReceiver = page.getByRole('table').locator('tbody').getByRole('row').first()
      await expect(existingReceiver).toBeVisible()
      const changeBtn = existingReceiver.getByRole('button', { name: 'Change' })
      await expect(changeBtn).toBeVisible()
      await changeBtn.click()
      await fillOutAddress(page, newAddress, 'mailing')
      await selectDone(page)
      const staffNoFeeRadio = page.getByRole('radio', { name: 'No Fee' })
      await expect(staffNoFeeRadio).toBeVisible()
      await staffNoFeeRadio.click()

      const submitBtn = page.getByRole('button', { name: 'File Now' })
      await expect(submitBtn).toBeVisible()
      const submitRequest = page.waitForRequest(`**/businesses/${identifier}/filings`, { timeout: 10000 })
      await submitBtn.click()
      const request = await submitRequest
      const requestBody = request.postDataJSON() as FilingSubmissionBody<{ changeOfReceivers: ReceiverPayload }>
      expect(requestBody.filing.changeOfReceivers.type).toBe(ReceiverType.ADDRESS)
      expect(requestBody.filing.changeOfReceivers.relationships.length).toBe(1)
      expect(requestBody.filing.changeOfReceivers.relationships[0]?.actions).toEqual([ActionType.ADDRESS_CHANGED])
      expect(requestBody.filing.changeOfReceivers.relationships[0]?.deliveryAddress).toEqual(newAddress)
    })
    test('amendReceiver', async ({ page }) => {
      await navigateToManageReceiversPage(page, ReceiverType.AMEND)
      await page.waitForLoadState('networkidle')
      const newAddress = {
        streetAddress: 'street',
        streetAddressAdditional: '',
        addressCity: 'city',
        addressCountry: 'CA',
        addressRegion: 'BC',
        deliveryInstructions: '',
        postalCode: 'V1N 4H8'
      }
      const newReceiver = {
        actions: [ActionType.ADDED],
        entity: {
          businessName: '',
          familyName: 'last name',
          givenName: 'first name',
          identifier: '',
          middleInitial: ''
        },
        deliveryAddress: newAddress,
        mailingAddress: newAddress,
        roles: [{ roleType: RoleType.RECEIVER }]
      }
      const changeAddress: ApiAddress = {
        streetAddress: 'changed street',
        streetAddressAdditional: '',
        addressCity: 'newCity',
        addressCountry: 'CA',
        addressRegion: 'BC',
        deliveryInstructions: '',
        postalCode: 'V1N 4H8'
      }
      const changeName: Partial<BusinessEntity> = {
        givenName: 'changed first name',
        familyName: 'changed last name'
      }
      const existingReceivers = await page.getByRole('table').locator('tbody').getByRole('row').all()
      expect(existingReceivers.length).toBe(3)
      const changeAddressReceiver = existingReceivers[0]!
      const changeNameReceiver = existingReceivers[1]!
      const ceaseReceiver = existingReceivers[2]!
      // change address
      await expect(changeAddressReceiver).toBeVisible()
      const changeBtn1 = changeAddressReceiver.getByRole('button', { name: 'Change' })
      await expect(changeBtn1).toBeVisible()
      await changeBtn1.click()
      await fillOutAddress(page, changeAddress, 'mailing')
      await selectDone(page)
      // change name
      await expect(changeNameReceiver).toBeVisible()
      const changeBtn2 = changeNameReceiver.getByRole('button', { name: 'Change' })
      await expect(changeBtn2).toBeVisible()
      await changeBtn2.click()
      await fillOutName(page, changeName)
      await selectDone(page)
      // cease
      await expect(ceaseReceiver).toBeVisible()
      const moreActionsBtn = ceaseReceiver.getByRole('button', { name: 'More Actions' })
      await expect(moreActionsBtn).toBeVisible()
      await moreActionsBtn.click()
      await page.getByRole('menuitem', { name: 'Delete' }).click()
      // add new
      const addButton = page.getByRole('button', { name: 'Add Receiver' })
      await expect(addButton).toBeVisible()
      await addButton.click()
      await fillOutNewRelationship(page, newReceiver)
      // staff pay
      const staffNoFeeRadio = page.getByRole('radio', { name: 'No Fee' })
      await expect(staffNoFeeRadio).toBeVisible()
      await staffNoFeeRadio.click()

      const submitBtn = page.getByRole('button', { name: 'File Now' })
      await expect(submitBtn).toBeVisible()
      const submitRequest = page.waitForRequest(`**/businesses/${identifier}/filings`, { timeout: 10000 })
      await submitBtn.click()
      const request = await submitRequest
      const requestBody = request.postDataJSON() as FilingSubmissionBody<{ changeOfReceivers: ReceiverPayload }>
      expect(requestBody.filing.changeOfReceivers.type).toBe(ReceiverType.AMEND)
      expect(requestBody.filing.changeOfReceivers.relationships.length).toBe(4)
      expect(requestBody.filing.changeOfReceivers.relationships[0]?.actions).toEqual([ActionType.ADDRESS_CHANGED])
      expect(requestBody.filing.changeOfReceivers.relationships[1]?.actions).toEqual([ActionType.NAME_CHANGED])
      expect(requestBody.filing.changeOfReceivers.relationships[2]?.actions).toEqual([ActionType.REMOVED])
      expect(requestBody.filing.changeOfReceivers.relationships[3]?.actions).toEqual([ActionType.ADDED])
    })
  })
})
