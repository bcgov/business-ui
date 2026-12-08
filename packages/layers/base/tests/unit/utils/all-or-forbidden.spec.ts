import { describe, expect, it } from 'vitest'

const failure = (status: number) => Promise.reject({ response: { status } })

describe('allOrForbidden', () => {
  it('returns the results in order, passing plain values through', async () => {
    expect(await allOrForbidden([Promise.resolve('a'), undefined, Promise.resolve(3)])).toEqual(['a', undefined, 3])
  })

  it('rejects with the 403 when another request fails first with a 401', async () => {
    await expect(allOrForbidden([failure(401), Promise.resolve('a'), failure(403)]))
      .rejects.toEqual({ response: { status: 403 } })
  })

  it('rejects with the first failure in list order when none is a 403', async () => {
    await expect(allOrForbidden([Promise.resolve('a'), failure(401), failure(500)]))
      .rejects.toEqual({ response: { status: 401 } })
  })
})
