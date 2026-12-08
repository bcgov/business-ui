import { describe, it, expect, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'

const { mockLogout } = vi.hoisted(() => ({ mockLogout: vi.fn() }))
mockNuxtImport('useConnectAuth', () => () => ({ logout: mockLogout }))
mockNuxtImport('useConnectAccountStore', () => () => ({ currentAccount: { id: 1222 } }))

describe('getInitErrorButtons', () => {
  it('401: Cancel and Log In', () => {
    const buttons = getInitErrorButtons(401)!

    expect(buttons.map(button => button.label)).toEqual(['Cancel', 'Log In'])
    expect(buttons[0]!.to).toMatch(/decide-business$/)
    buttons[1]!.onClick!({} as MouseEvent)
    expect(mockLogout).toHaveBeenCalledWith(window.location.href)
  })

  it('403: Go to Business Registry Dashboard', () => {
    const buttons = getInitErrorButtons(403)!

    expect(buttons.map(button => button.label)).toEqual(['Go to Business Registry Dashboard'])
    expect(buttons[0]!.to).toMatch(/dashboard$/)
  })

  it('404: Go to My Business Registry for the current account', () => {
    const buttons = getInitErrorButtons(404)!

    expect(buttons.map(button => button.label)).toEqual(['Go to My Business Registry'])
    expect(buttons[0]!.to).toMatch(/account\/1222$/)
  })

  it.each([500, 503, undefined])('%s: left to the caller', (status) => {
    expect(getInitErrorButtons(status)).toBeUndefined()
  })
})
