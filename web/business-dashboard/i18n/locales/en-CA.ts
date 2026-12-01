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
    historical: 'HISTORICAL',
    limitedRestoration: 'LIMITED RESTORATION'
  },
  label: {
    activeUntil: 'Active until {date}',
    doingBusinessAs: 'Doing Business As',
    exit: 'Exit',
    nameRequest: 'Name Request',
    refresh: 'Refresh',
    retry: 'Retry'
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
  toast: {
    outdatedData: 'Details on this page have been updated. Refresh to view the latest information.'
  }
}
