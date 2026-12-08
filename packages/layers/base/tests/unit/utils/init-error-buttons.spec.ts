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
    const logIn = buttons[1]!.onClick as (event: MouseEvent) => void
    logIn({} as MouseEvent)
    expect(mockLogout).toHaveBeenCalledWith(window.location.href)
  })

  it.each([403, 404])('%s: Go to My Business Registry for the current account', (status) => {
    const buttons = getInitErrorButtons(status)!

    expect(buttons.map(button => button.label)).toEqual(['Go to My Business Registry'])
    expect(buttons[0]!.to).toMatch(/account\/1222$/)
  })

  it.each([500, 503, undefined])('%s: left to the caller', (status) => {
    expect(getInitErrorButtons(status)).toBeUndefined()
  })
})
