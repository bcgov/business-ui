import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { StaffPaymentFieldset } from '#components'

describe('StaffPaymentFieldset', () => {
  it.each([false, true])('should pass attributes on to the rendered card (hideTitle: %s)', async (hideTitle) => {
    const wrapper = await mountSuspended(StaffPaymentFieldset, {
      props: { initializing: false, hideTitle, modelValue: getDefaultStaffPayment() },
      attrs: { 'data-testid': 'caller-id' },
      global: { stubs: { StaffPayment: true } }
    })

    expect(wrapper.findAll('[data-testid="caller-id"]')).toHaveLength(1)
    expect(wrapper.find('[data-testid="staff-payment-section"]').exists()).toBe(false)
  })
})
