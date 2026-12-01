/** Whether the failed request was the linked name request lookup. */
export const isNameRequestError = (error: unknown): boolean => {
  const { request, response } = (error || {}) as { request?: unknown, response?: { url?: string } }
  return `${response?.url || ''} ${typeof request === 'string' ? request : ''}`.includes('nameRequests/')
}
