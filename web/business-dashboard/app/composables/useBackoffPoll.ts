/** Calls `tick` on the back-off schedule until stopped or the owning scope is disposed. */
export const useBackoffPoll = (tick: () => unknown) => {
  let timer: ReturnType<typeof setTimeout> | undefined
  let startedAt: number

  const schedule = () => {
    timer = setTimeout(run, getBackoffInterval(Date.now() - startedAt))
  }

  const run = async () => {
    const runTimer = timer
    try {
      await tick()
    } catch (error) {
      console.warn('Dashboard poll failed', error)
    }
    // stopped or restarted during the tick: do not reschedule
    if (timer === runTimer) {
      schedule()
    }
  }

  function stop() {
    clearTimeout(timer)
    timer = undefined
  }

  function start() {
    stop()
    startedAt = Date.now()
    schedule()
  }

  tryOnScopeDispose(stop)

  return { start, stop }
}
