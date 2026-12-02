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
  ledgerAction: {
    amalgamateOut: 'Amalgamate Out',
    continueOut: 'Continue Out',
    fileACorrection: 'File a Correction',
    fileAWithdrawal: 'File a Withdrawal'
  },
  modal: {
    amalgamation: {
      continue: 'Continue with Amalgamation',
      description: 'You are about to amalgamate {boldStart}{name}{boldEnd} with one or more companies; once this process is completed and the required documents are filed, {boldStart}a new company will be created{boldEnd} and all of {boldStart}the amalgamating companies will become historical{boldEnd}, with historical companies {boldStart}permanently ceasing{boldEnd} to be incorporated companies under the {italicStart}Business Corporations Act{italicEnd}.',
      title: 'Amalgamation'
    },
    arReminders: {
      currentEmail: 'Current Email Address',
      emailText: 'Reminders are sent to the registered office email address:',
      emailsOff: 'Emails Off',
      emailsOn: 'Emails On',
      fetchError: 'Unable to load current setting',
      offWarning: 'You will not receive annual report reminders. If you forget to file your annual report on time, your business will no longer be in good standing and may be dissolved.',
      reminderText: 'A reminder to file your annual report',
      reminders: 'Email Reminders',
      saveError: 'Unable to save your change',
      title: 'Annual Report Reminders'
    },
    coa: {
      cancel: 'Return to dashboard',
      continue: 'Continue to Change of Address',
      description: 'Address changes take effect at 12:01 am Pacific time. No other filings can be performed until an Address Change has taken effect. If you need to perform other filings today, file them prior to your Address Change filing.',
      title: 'Address Change Effective 12:01 am'
    },
    comment: {
      label: 'Comment',
      required: 'Enter a comment.',
      save: 'Save',
      saveError: 'The comment could not be saved. Try again.',
      title: 'Comments ({count}) | Comment ({count}) | Comments ({count})',
      tooLong: '{count} character over the limit | {count} characters over the limit'
    },
    correction: {
      client: 'Client Error',
      description: 'Select who caused the correction. If client, completing party information and certification will be required. If staff, completing party information and certification will not be required.',
      required: 'Choose one option to proceed',
      staff: 'Staff Error',
      start: 'Start Correction',
      startError: 'The correction could not be started. Try again.',
      title: 'Correction Filing'
    },
    dissolution: {
      // wording by legal type, with a default for companies
      confirm: {
        CP: {
          button: 'Continue with Voluntary Dissolution',
          description: 'You are about to voluntarily dissolve {boldStart}{name}{boldEnd}; once this process is completed and the required documents are filed, the Cooperative Association will be struck from the register and dissolved, ceasing to be an incorporated cooperative under the {italicStart}Cooperative Association Act{italicEnd}.',
          title: 'Voluntary Dissolution'
        },
        GP: {
          button: 'Continue with Dissolution',
          description: 'You are about to dissolve {boldStart}{name}{boldEnd}; once this process is completed and the required documents are filed, the General Partnership will be struck from the register and dissolved, ceasing to be a registered business under the {italicStart}Partnership Act{italicEnd}.',
          title: 'Dissolution'
        },
        SP: {
          button: 'Continue with Dissolution',
          description: 'You are about to dissolve {boldStart}{name}{boldEnd}; once this process is completed and the required documents are filed, the Sole Proprietorship will be struck from the register and dissolved, ceasing to be a registered business under the {italicStart}Partnership Act{italicEnd}.',
          title: 'Dissolution'
        },
        default: {
          button: 'Continue with Voluntary Dissolution',
          description: 'You are about to voluntarily dissolve {boldStart}{name}{boldEnd}; once this process is completed and the required documents are filed, the Company will be struck from the register and dissolved, ceasing to be an incorporated company under the {italicStart}Business Corporations Act{italicEnd}.',
          title: 'Voluntary Dissolution'
        }
      },
      draftError: 'The dissolution could not be started. Try again.',
      notGoodStanding: {
        contact: 'Please file any overdue annual reports in your To Do list and try your voluntary dissolution again, or contact BC Registries staff:',
        reason: 'This business cannot be dissolved at this time because it is not in good standing with the Business Registry. There may be several reasons why a business is not in good standing, but the most common reason is an overdue annual report.',
        title: 'Business is not in good standing'
      },
      ok: 'OK'
    },
    freeze: {
      file: 'File',
      freezeDescription: 'You are about to freeze {business}. This filing will not appear in Filing History.',
      unfreezeDescription: 'You are about to unfreeze {business}. This filing will not appear in Filing History.'
    },
    staffFiling: {
      courtOrderHint: 'If this filing is pursuant to a court order, enter the court order number. If this filing is pursuant to a plan of arrangement, enter the court order number and select Plan of Arrangement.',
      detailInstruction: 'Enter a detail that will appear on the ledger for this entity:',
      dissolveIntro: 'You are about to dissolve {business}.',
      draftError: {
        undefined: {
          title: 'Unable to Start Filing',
          description: 'We could not create a draft of this filing. Try again later. If this problem continues, please contact us for help.'
        }
      },
      filingInstruction: 'Enter a {filing} that will appear on the ledger for this entity:',
      putBackOnIntro: 'You are about to put {business} back on the register.',
      putBackOnTitle: 'Correction - Put Back On',
      submitError: 'This filing could not be submitted. Try again.'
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
  staffFiling: {
    addStaffFiling: 'Add Staff Filing',
    menu: {
      adminFreeze: 'Freeze Business',
      adminUnfreeze: 'Unfreeze Business',
      administrativeDissolution: 'Administrative Dissolution',
      amendReceiver: 'Amend Receiver',
      appointLiquidator: 'Appoint Liquidator',
      appointReceiver: 'Appoint Receiver',
      ceaseLiquidator: 'Cease Liquidator',
      ceaseReceiver: 'Cease Receiver',
      changeAddressLiquidator: 'Liquidator Change of Address',
      changeAddressReceiver: 'Receiver Change of Address',
      consentAmalgamationOut: 'Consent to Amalgamate Out',
      consentContinuationOut: 'Consent to Continue Out',
      courtOrder: 'Add Court Order',
      delayDissolution: 'Delay of Dissolution',
      intentToLiquidate: 'Intent to Liquidate',
      limitedRestorationExtension: 'Extend Limited Restoration',
      limitedRestorationToFull: 'Convert to Full Restoration',
      liquidationReport: 'Liquidation Report',
      liquidatorFilings: 'Liquidator Filings',
      putBackOn: 'Put Back On',
      receiverFilings: 'Receiver Filings',
      recordConversion: 'Record Conversion',
      registrarsNotation: "Add Registrar's Notation",
      registrarsOrder: "Add Registrar's Order",
      restoration: 'Restore Company'
    },
    validation: {
      courtOrderNumberInvalid: 'Court order number is invalid',
      enterDetail: 'Enter a detailed comment',
      enterFiling: 'Enter a {filing}',
      invalidSpaces: 'Invalid spaces'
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
  tombstone: {
    businessInfo: 'View and Change Business Information',
    colinLink: 'Manage this business in Corporate Online',
    comments: 'Comments ({count}) | Comment ({count}) | Comments ({count})',
    menu: {
      agmExtension: 'Request AGM Extension',
      agmLocationChange: 'Request AGM Location Change',
      amalgamation: 'Amalgamate',
      arReminders: 'Annual Report Reminders',
      consentAmalgamationOut: 'Consent to Amalgamate Out',
      consentContinuationOut: 'Consent to Continue Out',
      delayDissolution: 'Delay Dissolution',
      digitalCredentials: 'Digital Business Cards',
      viewAccess: 'View Access',
      voluntaryDissolution: 'Dissolve this Business'
    },
    moreActions: 'More Actions',
    summary: 'Business Summary',
    tooltip: {
      agmExtension: 'Request an AGM extension. The longest extension granted at one time is six months.',
      agmExtensionRequirements: 'The business must be in good standing to request an AGM extension.',
      agmLocationChange: 'Request an AGM location change.',
      agmLocationChangeRequirements: 'The business must be in good standing to request an AGM location change.',
      amalgamation: 'Amalgamate with other businesses.',
      amalgamationFrozen: 'This business is frozen and cannot be involved in an amalgamation.',
      arReminders: 'Turn email reminders on or off.',
      colinLink: 'BC Limited Companies are managed in Corporate Online.',
      consentAmalgamationOut: 'Submit a Consent to Amalgamate Out of the province of B.C.',
      consentContinuationOut: 'Submit a Consent to Continue Out of the province of B.C.',
      delayDissolution: 'Request a delay of dissolution to extend the time before the business is struck from the corporate registry.',
      digitalCredentials: 'Manage the digital cards generated for the business.',
      summary: 'View and download a summary of information about the business.',
      summaryDisabled: 'Business Summaries are coming soon. Access them via BC OnLine or email bcregistries{\'@\'}gov.bc.ca for request information.',
      viewAccess: 'View the accounts that have access to this business.',
      voluntaryDissolution: 'Dissolving the business will make this business historical and it will be struck from the corporate registry.'
    }
  },
  tooltip: {
    pendingAddressChange: 'The updated office addresses will be legally effective on {date}. No other filings are allowed until then.'
  }
}
