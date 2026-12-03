import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'

describe('useBackoffPoll', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('does not tick until started', async () => {
    const tick = vi.fn()
    useBackoffPoll(tick)

    await vi.advanceTimersByTimeAsync(5000)

    expect(tick).not.toHaveBeenCalled()
  })

  it('ticks every second at first, then backs off', async () => {
    const tick = vi.fn()
    const { start, stop } = useBackoffPoll(tick)

    start()
    await vi.advanceTimersByTimeAsync(10000)
    expect(tick).toHaveBeenCalledTimes(10)

    await vi.advanceTimersByTimeAsync(9999)
    expect(tick).toHaveBeenCalledTimes(10)
    await vi.advanceTimersByTimeAsync(1)
    expect(tick).toHaveBeenCalledTimes(11)
    stop()
  })

  it('stops ticking when stopped', async () => {
    const tick = vi.fn()
    const { start, stop } = useBackoffPoll(tick)

    start()
    await vi.advanceTimersByTimeAsync(2000)
    stop()
    await vi.advanceTimersByTimeAsync(60000)

    expect(tick).toHaveBeenCalledTimes(2)
  })

  it('keeps polling after a failed tick', async () => {
    const tick = vi.fn().mockRejectedValueOnce(new Error('failed'))
    const { start, stop } = useBackoffPoll(tick)

    start()
    await vi.advanceTimersByTimeAsync(2000)

    expect(tick).toHaveBeenCalledTimes(2)
    stop()
  })

  it('stops when the owning scope is disposed', async () => {
    const tick = vi.fn()
    const scope = effectScope()
    scope.run(() => useBackoffPoll(tick).start())

    await vi.advanceTimersByTimeAsync(1000)
    scope.stop()
    await vi.advanceTimersByTimeAsync(60000)

    expect(tick).toHaveBeenCalledTimes(1)
  })
})
