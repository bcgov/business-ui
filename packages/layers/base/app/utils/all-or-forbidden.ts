/**
 * Promise.all that waits for every request, so the failure reported does not depend on which one lost the race.
 * - any 403: rejects with it (no access to the business, even if other requests answered 401)
 * - otherwise: rejects with the first failure in list order
 */
export async function allOrForbidden<T extends readonly unknown[] | []>(
  requests: T
): Promise<{ -readonly [P in keyof T]: Awaited<T[P]> }> {
  const results = await Promise.allSettled(requests)
  const failures = results.flatMap(result => result.status === 'rejected' ? [result.reason] : [])
  if (failures.length) {
    throw failures.find(failure => getErrorStatus(failure) === 403) ?? failures[0]
  }
  return results.map(result => (result as PromiseFulfilledResult<unknown>).value) as
    { -readonly [P in keyof T]: Awaited<T[P]> }
}
