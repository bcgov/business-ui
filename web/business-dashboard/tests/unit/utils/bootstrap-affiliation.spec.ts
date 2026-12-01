// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'

const unauthorized = { response: { status: 401 } }

describe('retryUnauthorized', () => {
  it('returns the first successful response without retrying', async () => {
    const request = vi.fn().mockResolvedValue('ok')

    await expect(retryUnauthorized(request, 3, 0)).resolves.toBe('ok')
    expect(request).toHaveBeenCalledTimes(1)
  })

  it('retries a 401 until the request succeeds', async () => {
    const request = vi.fn()
      .mockRejectedValueOnce(unauthorized)
      .mockRejectedValueOnce(unauthorized)
      .mockResolvedValue('ok')

    await expect(retryUnauthorized(request, 3, 0)).resolves.toBe('ok')
    expect(request).toHaveBeenCalledTimes(3)
  })

  it('gives up after the retries are used', async () => {
    const request = vi.fn().mockRejectedValue(unauthorized)

    await expect(retryUnauthorized(request, 3, 0)).rejects.toBe(unauthorized)
    expect(request).toHaveBeenCalledTimes(4)
  })

  it('does not retry other errors', async () => {
    const notFound = { response: { status: 404 } }
    const request = vi.fn().mockRejectedValue(notFound)

    await expect(retryUnauthorized(request, 3, 0)).rejects.toBe(notFound)
    expect(request).toHaveBeenCalledTimes(1)
  })
})
