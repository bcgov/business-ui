import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import { BusinessHelpContact } from '#components'

describe('BusinessHelpContact', () => {
  afterEach(() => {
    updateAppConfig({ businessHelpContact: 'registries' })
  })

  it('shows the registries numbers and hours by default', async () => {
    const wrapper = await mountSuspended(BusinessHelpContact)
    const text = wrapper.text()

    expect(text).toContain('Monday to Friday, 9:00am - 4:00pm Pacific Time')
    expect(text).toContain('Canada and U.S. Toll Free:')
    expect(text).toContain('1-877-526-1526')
    expect(text).toContain('250-387-7848')
    expect(wrapper.find('a[href="tel:+1-877-526-1526"]').exists()).toBe(true)
    expect(text).toContain('BCRegistries@gov.bc.ca')
  })

  it('shows the maximus numbers and hours when the app config asks for them', async () => {
    updateAppConfig({ businessHelpContact: 'maximus' })
    const wrapper = await mountSuspended(BusinessHelpContact)
    const text = wrapper.text()

    expect(text).toContain('Monday to Friday, 8:30am - 4:30pm Pacific Time')
    expect(text).toContain('1-877-370-1033')
    expect(text).toContain('1-250-370-1033')
    expect(text).not.toContain('526-1526')
    expect(wrapper.find('a[href="tel:+1-877-370-1033"]').exists()).toBe(true)
    expect(text).toContain('BCRegistries@gov.bc.ca')
  })
})
