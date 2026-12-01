// eslint-disable-next-line max-len
// Based on API enum: https://github.com/bcgov/lear/blob/main/legal-api/src/legal_api/services/warnings/business/business_checks/__init__.py#L18
// Fill in others as needed
export enum ApiWarningType {
  COMPLIANCE = 'COMPLIANCE',
  FUTURE_EFFECTIVE_AMALGAMATION = 'FUTURE_EFFECTIVE_AMALGAMATION',
  INVOLUNTARY_DISSOLUTION = 'INVOLUNTARY_DISSOLUTION',
  LIQUIDATION = 'LIQUIDATION',
  MISSING_REQUIRED_BUSINESS_INFO = 'MISSING_REQUIRED_BUSINESS_INFO',
  NOT_IN_GOOD_STANDING = 'NOT_IN_GOOD_STANDING'
}
