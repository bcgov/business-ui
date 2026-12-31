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
    address: 'Address',
    businessAddresses: 'Business Addresses',
    custodianOfRecords: 'Custodian of Records',
    doingBusinessAs: 'Doing Business As',
    entityType: 'Entity Type',
    exit: 'Exit',
    hideDetails: 'Hide Details',
    information: 'Information',
    nameRequest: 'Name Request',
    officeAddresses: 'Office Addresses',
    partners: 'Partners',
    pending: 'Pending',
    pendingStaffReview: 'PENDING STAFF REVIEW',
    proprietor: 'Proprietor',
    refresh: 'Refresh',
    retry: 'Retry',
    toDo: 'To Do'
  },
  ledgerAction: {
    amalgamateOut: 'Amalgamate Out',
    continueOut: 'Continue Out',
    fileACorrection: 'File a Correction',
    fileAWithdrawal: 'File a Withdrawal'
  },
  modal: {
    addDetail: {
      required: 'Enter a detail.'
    },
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
      saveError: 'The comment could not be saved. Try again.',
      title: 'Comments ({count}) | Comment ({count}) | Comments ({count})'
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
    error: {
      todo: {
        answerAffiliation: {
          undefined: {
            title: 'Error updating affiliation invitation.',
            description: 'An error happened while updating affiliation invitation. Please try again later.'
          }
        },
        loadAffiliations: {
          undefined: {
            title: 'Error fetching affiliation invitation.',
            description: 'An error happened while fetching affiliation invitation. Please try again later.'
          }
        }
      }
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
    },
    todo: {
      cancelPayment: {
        cancel: "Don't Cancel",
        confirm: 'Cancel Payment',
        description: 'Cancel payment for your {name}?',
        error: 'We were unable to cancel your payment. Try again.',
        title: 'Cancel Payment?'
      },
      deleteDraft: {
        cancel: 'Go Back',
        confirm: 'Delete Draft',
        description: 'This action will permanently delete the application and all associated information. You will need to start a new application to complete the {name}.',
        error: 'We were unable to delete your filing. Try again.',
        title: 'Delete Draft'
      }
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
      agmExtension: 'AGM Extension',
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
  todo: {
    affiliation: {
      allowed: {
        annualReports: 'File Annual Reports,',
        directors: 'Appoint and cease directors,',
        dissolution: 'File dissolution,',
        otherAccounts: 'Authorize other accounts to manage this business.',
        recordsOffice: 'Change the records office of the business, and'
      },
      allows: 'Allowing {account} to manage all Registries activities for {business} will allow it to do the following (including but not limited to)',
      from: 'From: {name}',
      onlyIfRecognized: 'Only authorize this account if you recognize it.',
      request: 'The following account is requesting authorization to manage Registries activities for {business}:',
      requestorMessage: 'Requestor message:'
    },
    annualReport: {
      availableAfter: 'Available after your {year} Annual Report is filed.',
      availableAfterAgmExtension: 'Available after your AGM extension request is reviewed.',
      subtitle: '(including Address and/or Director Change)'
    },
    button: {
      amalgamationApplication: 'Fill out Amalgamation Application',
      authorize: 'Authorize',
      beginApplication: 'Begin Application',
      cancelPayment: 'Cancel Payment',
      changePaymentType: 'Change Payment Type',
      continuationIn: 'Begin Continuation',
      deleteAlteration: 'Delete changes to company information',
      deleteDraft: 'Delete draft',
      deleteNamed: 'Delete {name}',
      deleteSpecialResolution: 'Delete Special Resolution',
      doNotAuthorize: 'Do not authorize',
      fileAnnualReport: 'File Annual Report',
      fileLiquidationReport: 'File Liquidation Report',
      fileConversion: 'File Record Conversion',
      incorporationApplication: 'Incorporate a Numbered Company',
      incorporationApplicationWithNr: 'Incorporate using this NR',
      makeChanges: 'Make Changes',
      registration: 'Register using this NR',
      resume: 'Resume',
      resumePayment: 'Resume Payment',
      retryPayment: 'Retry Payment',
      reviewImportedData: 'Review now'
    },
    // titles by dissolution type; firm: a firm's voluntary dissolution
    dissolution: {
      administrative: 'Administrative Dissolution',
      delay: 'Delay of Dissolution',
      firm: 'Dissolution',
      involuntary: 'Dissolved for Failure to File',
      voluntary: 'Voluntary Dissolution'
    },
    due: 'Due: {date}',
    empty: {
      description: 'Filings that require your attention will appear here',
      title: "You don't have anything to do yet"
    },
    expansion: {
      changeRequested: 'Please make the following updates to your continuation authorization document.',
      conversion: 'BC Registries is missing information about this business.',
      correction: {
        inReview: 'This filing is in review and has been saved as a draft.',
        processingTimes: 'Normal processing times are 2 to 5 business days. Priority processing times are 1 to 2 business days.'
      },
      onlineBanking: {
        status: 'This {name} is pending payment and/or processing at your bank.',
        steps: {
          accountNumber: 'Enter this payment identifier as your account number:',
          creditCard: 'You can {boldStart}use a credit card to pay{boldEnd} for this {name} immediately by selecting "Change Payment Type".',
          logIn: 'If you have not done so, {boldStart}log in to your online bank account{boldEnd} to pay the outstanding balance on your BC Registries and Online Services account.',
          payee: 'Enter {boldStart}"BC Registries"{boldEnd} as payee.',
          processingTime: 'Once submitted through your bank, Online Banking payments can take {boldStart}2 to 5 days to be processed{boldEnd}.',
          untilReceived: '{boldStart}Changes based on this {name} will not appear{boldEnd} and {boldStart}other products and services{boldEnd} for this business {boldStart}will not be available{boldEnd} until the payment for this {name} is received by BC Registries and Online Services.'
        },
        title: 'Online Banking Payment Pending'
      },
      paymentIncomplete: 'Payment Incomplete - {title}',
      paymentPending: {
        next: 'Select "Resume Payment" to continue.',
        status: 'This {name} is pending payment. The payment may still be in progress or may have been interrupted.',
        title: 'Payment Incomplete'
      },
      paymentUnsuccessful: {
        next: 'Select "Retry Payment" to continue.',
        status: 'This {name} is pending payment. The payment appears to have been unsuccessful.',
        title: 'Payment Unsuccessful'
      }
    },
    nameRequest: {
      applicant: 'Name Request Applicant',
      conditionConsent: 'Condition/Consent',
      consent: {
        notReceived: 'Not Received',
        notRequired: 'Not Required',
        received: 'Received',
        waived: 'Waived'
      },
      requestType: {
        amalgamation: 'Amalgamation',
        continuationIn: 'Continuation In',
        newBusiness: 'New Business',
        restoration: 'Restoration Request'
      },
      soleProp: '{description} or Doing Business As (DBA)'
    },
    obligations: {
      changesInclude: 'Changes include:',
      corp: {
        act: 'Business Corporations Act',
        changes: {
          addresses: {
            description: "update any changes to a company's registered or records office addresses as they occur.",
            label: 'Company address changes'
          },
          annualReports: {
            description: 'file an annual report each year within two months after each anniversary of the date on which the company was recognized. This ensures your company remains in good standing with the Registrar.',
            label: 'Annual Reports'
          },
          directors: {
            description: "update director information within 15 days of any change (appointing, ceasing or updating an existing director's name or address)",
            label: 'Director changes'
          }
        },
        statement: '{title} You are required by the {act} to keep the information about your corporation up to date with the Registrar: For example, you must file annual reports, director changes and address changes.',
        title: 'Legal Obligations:',
        url: 'https://www2.gov.bc.ca/gov/content/employment-business/business/managing-a-business/permits-licences/businesses-incorporated-companies/incorporated-companies#manage'
      },
      firm: {
        act: 'Partnership Act',
        changes: {
          businessAddress: {
            description: 'change the delivery address and mailing address of your business.',
            label: 'Business address changes'
          },
          businessName: {
            description: 'changing the name of your business will also require a new Name Request.',
            label: 'Business name changes'
          },
          dissolution: {
            description: 'when a business is no longer required it needs to be dissolved.',
            label: 'Dissolving a Sole Proprietorship or Partnership'
          },
          membership: {
            description: 'change the partners of your General Partnership.',
            label: 'Membership of Partnership changes'
          },
          natureOfBusiness: {
            description: 'significant changes to the nature of your business.',
            label: 'Nature of business changes'
          },
          partyDetails: {
            description: 'change the legal name or mailing and delivery addresses of an existing Proprietor or Partner.',
            label: 'Proprietor/Partner address or legal name changes'
          }
        },
        statement: '{title} You are required by the {act} to keep the information about your firm up to date with the Registrar. Please update changes as they occur.',
        title: 'Obligations:',
        url: 'https://www2.gov.bc.ca/gov/content/employment-business/business/managing-a-business/permits-licences/businesses-incorporated-companies/proprietorships-partnerships'
      },
      moreInfo: 'Find out more detailed information',
      readLess: 'Read less',
      readMore: 'Read more about your obligations'
    },
    reviewImportedData: {
      directorAddress: 'Director address',
      officeAddress: 'Office address',
      subtitle: 'Until updated, the listed items below may impact your ability to submit other reports.',
      text: 'Some of the following information is either missing or incorrect. Please review and make the following changes:'
    },
    status: {
      changeRequested: 'CHANGE REQUESTED',
      continuationApproved: 'Continuation Authorization APPROVED',
      draft: 'DRAFT',
      paid: 'PAID',
      paymentCompleted: 'PAYMENT COMPLETED',
      paymentIncomplete: 'PAYMENT INCOMPLETE',
      pending: 'PENDING',
      pendingOnlineBanking: 'ONLINE BANKING PAYMENT PENDING'
    },
    // titles of the receiver and liquidator filings, by sub-type
    subTypeTitle: {
      amendReceiver: 'Amend Receiver Information',
      appointLiquidator: 'Notice of Appointment of Liquidator',
      appointReceiver: 'Notice of Appointment of Receiver or Receiver Manager',
      ceaseLiquidator: 'Notice of Ceasing to Act as Liquidator',
      ceaseReceiver: 'Notice of Ceasing to Act as Receiver or Receiver Manager',
      changeAddressLiquidator: 'Notice of Change of Address of Liquidator and/or Liquidation Records Office',
      changeAddressReceiver: 'Notice of Receiver Change of Address Filing',
      intentToLiquidate: 'Statement of Intent to Liquidate',
      liquidationReport: 'Liquidation Report',
      undefined: 'Unknown'
    },
    title: {
      affiliation: 'Request for authorization to manage this business',
      alterationToBen: '{name} - {corp} to a BC Benefit Company',
      annualReport: 'File {year} Annual Report',
      liquidationReport: 'File {year} Liquidation Report',
      changeOfAddress: 'File Address Change',
      changeOfDirectors: 'File Director Change',
      changeOfRegistration: 'Change to {corp} Registration',
      correction: '{name} - {corrected}',
      priority: 'Priority {title}',
      reviewImportedData: 'Review your migrated information',
      transition: 'Post Restoration Transition Application'
    },
    transition: {
      checkbox: 'Office addresses are correct and all current directors are listed for this business.',
      text: 'A new {italicStart}Business Corporations Act{italicEnd} came into effect while this business was dissolved. Transition this business so that it operates under this new legislation.'
    }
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
