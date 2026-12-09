import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia } from 'pinia'
import { PiniaColada, useQueryCache } from '@pinia/colada'
import { createApp, nextTick, reactive } from 'vue'
import accountSwitchCachePlugin from '../../../app/plugins/account-switch-cache'

const { accountStore } = vi.hoisted(() => ({ accountStore: { currentAccount: { id: 1 } } }))
mockNuxtImport('useConnectAccountStore', () => () => accountStore)

describe('account-switch-cache plugin', () => {
  let queryCache: ReturnType<typeof useQueryCache>

  const isStale = (key: (string | number)[]) => queryCache.getEntries({ key, exact: true })[0]!.stale

  beforeEach(() => {
    const pinia = createPinia()
    createApp({}).use(pinia).use(PiniaColada)
    setActivePinia(pinia)
    accountStore.currentAccount = reactive({ id: 1 })
    queryCache = useQueryCache()
    const keys = [['business', 1, 'BC1234567', 'addresses'], ['business', 2, 'BC1234567', 'addresses'], ['other', 1]]
    for (const key of keys) {
      queryCache.setQueryData(key, {})
      queryCache.ensure({ key, query: async () => ({}), staleTime: 60000 })
    }
    // @ts-expect-error - the plugin takes no nuxtApp
    accountSwitchCachePlugin()
  })

  it('leaves the cache alone until the account is switched', () => {
    expect(isStale(['business', 1, 'BC1234567', 'addresses'])).toBe(false)
    expect(isStale(['business', 2, 'BC1234567', 'addresses'])).toBe(false)
  })

  it('marks the business calls of other accounts stale on a switch', async () => {
    accountStore.currentAccount.id = 2
    await nextTick()

    expect(isStale(['business', 1, 'BC1234567', 'addresses'])).toBe(true)
    expect(isStale(['business', 2, 'BC1234567', 'addresses'])).toBe(false)
    expect(isStale(['other', 1])).toBe(false)
  })
})
