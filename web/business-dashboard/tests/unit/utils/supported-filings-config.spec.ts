// @vitest-environment node
import { describe, expect, it } from 'vitest'

describe('getSupportedFilingsConfig', () => {
  it.each([
    ['a legacy filing', 'alteration', { correction: 'legacy', filing: 'legacy' }],
    ['a filing that is off', 'changeOfReceivers', { correction: 'off', filing: 'off' }],
    ['officer change', 'changeOfOfficers', { correction: 'off', filing: 'modern' }],
    ['a filing with no entry', 'agmExtension', { correction: 'off', filing: 'legacy' }]
  ])('built-in: %s', (_case, filingType, expected) => {
    expect(getSupportedFilingsConfig(filingType)).toEqual(expected)
  })

  it('a flag target replaces both the filing and the correction target', () => {
    expect(getSupportedFilingsConfig('alteration', undefined, { alteration: 'modern' }))
      .toEqual({ correction: 'modern', filing: 'modern' })
  })

  it('a flag config replaces only what it sets', () => {
    expect(getSupportedFilingsConfig('alteration', undefined, { alteration: { correction: 'modern' } }))
      .toEqual({ correction: 'modern', filing: 'legacy' })
  })

  it('a sub-type entry wins over its type, keeping the type meta', () => {
    const flagConfig: SupportedFilingsConfig = {
      changeOfReceivers: {
        appointReceiver: { filing: 'modern', meta: { b: 2 } },
        filing: 'legacy',
        meta: { a: 1 }
      }
    }

    expect(getSupportedFilingsConfig('changeOfReceivers', 'appointReceiver', flagConfig))
      .toEqual({ correction: 'off', filing: 'modern', meta: { a: 1, b: 2 } })
    // other sub-types use the type's own targets
    expect(getSupportedFilingsConfig('changeOfReceivers', 'ceaseReceiver', flagConfig))
      .toEqual({ correction: 'off', filing: 'legacy', meta: { a: 1 } })
  })

  it('a type with only sub-type entries falls back to the built-in entry for other sub-types', () => {
    const flagConfig: SupportedFilingsConfig = { changeOfReceivers: { appointReceiver: 'modern' } }

    expect(getSupportedFilingsConfig('changeOfReceivers', 'appointReceiver', flagConfig))
      .toEqual({ correction: 'modern', filing: 'modern' })
    expect(getSupportedFilingsConfig('changeOfReceivers', 'ceaseReceiver', flagConfig))
      .toEqual({ correction: 'off', filing: 'off' })
  })
})
