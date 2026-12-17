/** Why an AGM extension request cannot be granted. */
export enum AgmExtensionDeclineReason {
  // not one of the rule results: added from the current standing of the business
  NOT_IN_GOOD_STANDING = 'NOT_IN_GOOD_STANDING',
  REQUEST_PERIOD_EXPIRED = 'REQUEST_PERIOD_EXPIRED',
  MAXIMUM_EXTENSION_REACHED = 'MAXIMUM_EXTENSION_REACHED'
}
