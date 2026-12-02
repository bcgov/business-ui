/* eslint-disable max-len */
export default {
  connect: {
    label: {
      sbcAccountCreation: 'Create a BC Registries Account'
    },
    page: {
      createAccount: {
        description: ['Create a new account to use your services and manage all of your businesses within BC Registries.']
      },
      login: {
        h1: 'Log in to the BC Business Registry',
        description: '',
        descriptionBCSC: 'You’ll need a BC Services Card account to use this service. Signing in will securely link your account to BC Registries and prove your identity online.'
      }
    }
  },
  badge: {
    authorizedToAmalgamateOut: 'AUTHORIZED TO AMALGAMATE OUT',
    authorizedToContinueOut: 'AUTHORIZED TO CONTINUE OUT',
    historical: 'HISTORICAL',
    limitedRestoration: 'LIMITED RESTORATION',
    pending: 'PENDING'
  },
  label: {
    activeUntil: 'Active until {date}',
    add: 'Add',
    businessAddresses: 'Business Addresses',
    custodianOfRecords: 'Custodian of Records',
    doingBusinessAs: 'Doing Business As',
    exit: 'Exit',
    hideDetails: 'Hide Details',
    nameRequest: 'Name Request',
    officeAddresses: 'Office Addresses',
    partners: 'Partners',
    pending: 'Pending',
    pendingStaffReview: 'PENDING STAFF REVIEW',
    proprietor: 'Proprietor',
    refresh: 'Refresh',
    retry: 'Retry'
  },
  modal: {
    coa: {
      cancel: 'Return to dashboard',
      continue: 'Continue to Change of Address',
      description: 'Address changes take effect at 12:01 am Pacific time. No other filings can be performed until an Address Change has taken effect. If you need to perform other filings today, file them prior to your Address Change filing.',
      title: 'Address Change Effective 12:01 am'
    }
  },
  page: {
    dashboard: {
      title: 'Business Dashboard - BC Registries and Online Services'
    },
    entityError: {
      desc: 'Your account is currently unable to access this {subject}. This may be because of the following:',
      h1: 'Unable to Access {subject}',
      invalidNr: {
        CONSUMED: 'The name request has already been consumed.',
        EXPIRED: 'The name request has expired.',
        NEED_CONSENT: 'The name request number is awaiting consent.',
        NOT_APPROVED: 'The name request has not been approved.',
        NOT_FOUND: 'The name request number could not be found.',
        h1: 'Invalid Name Request',
        undefined: 'An unexpected error has occurred.'
      },
      owner: {
        account: 'account',
        business: 'Business'
      },
      reason: {
        invalidIdentifier: 'The specified Business Identifier is not valid.',
        invalidUrl: 'The specified URL is not valid — exit and return to the Business Registry page.',
        notAuthorized: 'Your account is not authorized to access this {subject} — contact the {owner} owner to get access.',
        sessionTimedOut: 'Your login session has timed out — please exit and then login again.'
      },
      retryOrExit: 'You can retry now, or you can exit and try to access this {subject} at another time.',
      title: 'Business Dashboard - BC Registries and Online Services'
    }
  },
  text: {
    completeYourFiling: 'Complete your filing to display',
    continuationInReview: 'BC Registries will review your documents and contact you with the results within 5 business days.',
    noDirectors: 'There are currently no directors.',
    nrApproved: 'Name Request APPROVED - {expiry}',
    nrExpired: 'Expired',
    nrExpires: 'Expires today | Expires tomorrow | Expires in {days} days'
  },
  toast: {
    outdatedData: 'Details on this page have been updated. Refresh to view the latest information.'
  },
  tooltip: {
    pendingAddressChange: 'The updated office addresses will be legally effective on {date}. No other filings are allowed until then.'
  }
}
