/** Query param set when the dashboard redirects from a completed bootstrap filing to its business. */
export const BOOTSTRAP_QUERY = 'bootstrap'

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// 403: logged in without access; 401: the same from LEAR versions before that
export const REFUSED_STATUSES = [401, 403]

/** Retries a 401 or 403: auth's affiliation lags the filer right after a bootstrap filing completes. */
export async function retryRefused<T>(request: () => Promise<T>, retries = 3, delayMs = 1500): Promise<T> {
  try {
    return await request()
  } catch (error) {
    if (retries < 1 || !REFUSED_STATUSES.includes(getErrorStatus(error) as number)) {
      throw error
    }
    await wait(delayMs)
    return retryRefused(request, retries - 1, delayMs)
  }
}
