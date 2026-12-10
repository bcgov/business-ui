import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import gtmPlugin from '../../../app/plugins/gtm.client'
import { mockRtc } from '../setup'

const { createGtm, gtmInstance } = vi.hoisted(() => {
  const gtmInstance = { install: () => {} }
  return { createGtm: vi.fn(() => gtmInstance), gtmInstance }
})
vi.mock('@gtm-support/vue-gtm', () => ({ createGtm }))

describe('gtm.client plugin', () => {
  const use = vi.fn()
  // @ts-expect-error - only the vue app is needed
  const runPlugin = () => gtmPlugin({ vueApp: { use } })

  beforeEach(() => {
    vi.clearAllMocks()
    mockRtc.gtmId = 'GTM-TEST123'
    mockRtc.playwright = false
  })

  afterEach(() => {
    delete mockRtc.gtmId
    mockRtc.playwright = false
  })

  it('installs gtm with the configured id', () => {
    runPlugin()

    expect(createGtm).toHaveBeenCalledWith({ defer: true, id: 'GTM-TEST123' })
    expect(use).toHaveBeenCalledWith(gtmInstance)
  })

  it('trims whitespace around the id', () => {
    mockRtc.gtmId = ' GTM-TEST123 '
    runPlugin()

    expect(createGtm).toHaveBeenCalledWith({ defer: true, id: 'GTM-TEST123' })
  })

  it.each([
    ['empty', ''],
    ['whitespace only', ' '],
    ['undefined', undefined]
  ])('does not install gtm when the id is %s', (_, gtmId) => {
    mockRtc.gtmId = gtmId
    runPlugin()

    expect(createGtm).not.toHaveBeenCalled()
    expect(use).not.toHaveBeenCalled()
  })

  it('does not install gtm under playwright', () => {
    mockRtc.playwright = true
    runPlugin()

    expect(createGtm).not.toHaveBeenCalled()
    expect(use).not.toHaveBeenCalled()
  })
})
