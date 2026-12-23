import { h } from 'vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import { FormReviewList, FormReviewRow } from '#components'

function mountList(props: { divided?: boolean } = {}) {
  return mountSuspended(FormReviewList, {
    props,
    slots: {
      default: () => [
        h(FormReviewRow, { label: 'AGM Year' }, () => '2025'),
        h(FormReviewRow, { label: 'Reason' }, () => 'Line one\nLine two')
      ]
    }
  })
}

describe('FormReviewList / FormReviewRow', () => {
  it('renders each row label as a dt and its slot content as a dd inside a dl', async () => {
    const wrapper = await mountList()

    expect(wrapper.element.tagName).toBe('DL')
    expect(wrapper.findAll('dt').map(t => t.text())).toEqual(['AGM Year', 'Reason'])
    expect(wrapper.findAll('dd').map(d => d.text())).toEqual(['2025', 'Line one\nLine two'])
  })

  it('divides rows by default', async () => {
    const wrapper = await mountList()

    expect(wrapper.classes()).toContain('divide-y')
    expect(wrapper.classes()).not.toContain('space-y-6')
    const row = wrapper.find('dt').element.parentElement!
    expect(row.classList.contains('py-6')).toBe(true)
  })

  it('uses spacing instead of dividers when divided is false', async () => {
    const wrapper = await mountList({ divided: false })

    expect(wrapper.classes()).toContain('space-y-6')
    expect(wrapper.classes()).not.toContain('divide-y')
    const row = wrapper.find('dt').element.parentElement!
    expect(row.classList.contains('py-6')).toBe(false)
  })

  it('defaults a row rendered outside a list to the divided styling', async () => {
    const wrapper = await mountSuspended(FormReviewRow, {
      props: { label: 'Standalone' },
      slots: { default: 'Value' }
    })

    expect(wrapper.find('dt').text()).toBe('Standalone')
    expect(wrapper.find('dd').text()).toBe('Value')
    expect(wrapper.classes()).toContain('py-6')
  })
})
