const SECOND = 1000
const MINUTE = 60 * SECOND

/**
 * Delay before the next poll, by time since polling started.
 * - first 10 seconds: every second
 * - first minute: every 10 seconds
 * - first 30 minutes: every minute
 * - after: every hour
 */
export const getBackoffInterval = (elapsedMs: number): number => {
  if (elapsedMs < 10 * SECOND) {
    return SECOND
  }
  if (elapsedMs < MINUTE) {
    return 10 * SECOND
  }
  if (elapsedMs < 30 * MINUTE) {
    return MINUTE
  }
  return 60 * MINUTE
}
