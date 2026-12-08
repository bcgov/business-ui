export type NrConsentState = 'notReceived' | 'notRequired' | 'received' | 'waived'

const REQUEST_TYPES: Partial<Record<NrRequestActionCode, string>> = {
  [NrRequestActionCode.AMALGAMATE]: 'amalgamation',
  [NrRequestActionCode.MOVE]: 'continuationIn',
  [NrRequestActionCode.NEW_BUSINESS]: 'newBusiness',
  [NrRequestActionCode.RESTORE]: 'restoration'
}

/** The `todo.nameRequest.requestType` key for what the name was requested for. */
export const getNrRequestType = (nameRequest: NameRequest): string | undefined =>
  REQUEST_TYPES[nameRequest.request_action_cd]

/** Where the consent an approval was conditional on stands (consentFlag: null none needed, R received, N waived). */
export const getNrConsentState = (nameRequest: NameRequest): NrConsentState => {
  const { consentFlag, state } = nameRequest
  if (state === NameRequestState.APPROVED || consentFlag === null) {
    return 'notRequired'
  }
  if (consentFlag === 'R') {
    return 'received'
  }
  return consentFlag === 'N' ? 'waived' : 'notReceived'
}

export const getNrApplicantName = (applicant?: NrApplicant): string =>
  [applicant?.firstName, applicant?.middleName, applicant?.lastName].filter(Boolean).join(' ')

/** The applicant's address on one line, country by name. */
export const getNrApplicantAddress = (applicant?: NrApplicant): string => {
  if (!applicant) {
    return ''
  }
  const country = isoCountriesList.find(item => item.alpha_2 === applicant.countryTypeCd)?.name
  return [
    applicant.addrLine1,
    applicant.addrLine2,
    applicant.addrLine3,
    applicant.city,
    applicant.stateProvinceCd,
    applicant.postalCd,
    country
  ].filter(Boolean).join(', ')
}
