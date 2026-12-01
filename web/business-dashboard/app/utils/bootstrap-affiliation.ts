/** Query param set when the dashboard redirects from a completed bootstrap filing to its business. */
export const BOOTSTRAP_QUERY = 'bootstrap'

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

/** Retries a 401: auth's affiliation lags the filer right after a bootstrap filing completes. */
export async function retryUnauthorized<T>(request: () => Promise<T>, retries = 3, delayMs = 1500): Promise<T> {
  try {
    return await request()
  } catch (error) {
    if (retries < 1 || getErrorStatus(error) !== 401) {
      throw error
    }
    await wait(delayMs)
    return retryUnauthorized(request, retries - 1, delayMs)
  }
}
