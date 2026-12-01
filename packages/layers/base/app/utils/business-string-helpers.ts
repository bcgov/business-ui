/**
 * Converts a string in "camelCase" (or "PascalCase") to a string of separate, title-case words,
 * suitable for a title or proper name.
 * @param s the string to convert
 * @returns the converted string
 */
export const camelCaseToWords = (s: string): string => {
  const words = s?.split(/(?=[A-Z])/).join(' ').replace(/^\w/, c => c.toUpperCase()) || ''
  // SPECIAL CASE: convert 'Agm' to uppercase
  return words.replace('Agm', 'AGM')
}

export const isTempRegIdentifier = (identifier: string): boolean => {
  const tempRegIdRgx = /^T\w{9}$/
  // real tramway identifiers (TMY + 7 digits) have the temp id shape
  const tramwayIdRgx = /^TMY\d{7}$/
  return tempRegIdRgx.test(identifier) && !tramwayIdRgx.test(identifier)
}
