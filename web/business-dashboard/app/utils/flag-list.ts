/** Whether a list flag (array, or comma- or space-separated string) contains the exact value. */
export const flagListIncludes = (flagValue: unknown, value?: string): boolean => {
  if (!value) {
    return false
  }
  let values: unknown[] = []
  if (typeof flagValue === 'string') {
    values = flagValue.split(/[\s,]+/)
  } else if (Array.isArray(flagValue)) {
    values = flagValue
  }
  return values.some(item => typeof item === 'string' && item.trim() === value)
}
