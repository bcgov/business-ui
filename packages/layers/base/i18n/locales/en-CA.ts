/* eslint-disable max-len */
export default {
  /* Ordering should be alphabetical unless otherwise specified */
  act: {
    businessCorpPreExistingCompanyProvisions: 'Business Corporations Act (Section 442.1)'
  },
  badge: {
    added: 'ADDED',
    addressChanged: 'ADDRESS CHANGED',
    ceased: 'CEASED',
    changed: 'CHANGED',
    corrected: 'CORRECTED',
    deleted: 'DELETED',
    emailChanged: 'EMAIL CHANGED',
    modifiedByStaff: 'MODIFIED BY STAFF',
    inLiquidation: 'IN LIQUIDATION',
    nameChanged: 'NAME CHANGED',
    removed: 'REMOVED',
    rolesChanged: 'ROLES CHANGED'
  },
  businessAlert: {
    /* Alert text based on BusinessAlert enum */
    amalgamation: {
      businesses: 'The businesses involved in this amalgamation are:',
      content: 'If you have any questions, please contact BC Registry Services:',
      intoNamed: 'This business is amalgamating into {name}',
      intoNamedStaff: 'This business is amalgamating into {name} with the filing ID {filing}',
      intoNumbered: 'This business is amalgamating into a numbered company.',
      intoNumberedStaff: 'This business is amalgamating into a numbered company with the filing ID {filing}',
      label: 'This corporation is part of an amalgamation and is scheduled to become historical on {date}'
    },
    compliance: {
      content: 'To resolve this issue, you MUST contact BC Registry Services:',
      label: 'This business is not in compliance'
    },
    disabled: {
      content: 'This business is disabled.',
      contentExtra: {
        default: 'For assistance, please contact BC Registry Services:'
      },
      label: 'This business is disabled'
    },
    dissolution: {
      content: {
        ars: 'The business may be struck from the Corporate Registry as soon as {boldStart}{date}{boldEnd} due to overdue annual reports. Please file the annual reports immediately to return the business to good standing.',
        ta: 'The business may be struck from the Corporate Registry as soon as {boldStart}{date}{boldEnd} due to an overdue post restoration transition application. Please file the post restoration transition application immediately to return the business to good standing.'
      },
      contentExtra: {
        default: 'You can request up to two 6-month delays to postpone dissolution. If a business requires more time and has valid reasons for a longer delay, they may place a request by emailing {link}',
        maxDelaysReached: 'The maximum number of dissolution delays has been used. Businesses are only allowed to request up to two 6 month delays. If a business requires more time and has valid reasons for a longer delay, they may place a request by emailing {link}',
        emailLink: "BCRegistries{'@'}gov.bc.ca",
        emailTo: "mailto:bcregistries{'@'}gov.bc.ca"
      },
      label: 'Urgent - this business is in the process of being dissolved'
    },
    frozen: {
      content: 'This business is frozen and therefore no filings can be completed at this time.',
      contentExtra: {
        default: 'For assistance, please contact BC Registry Services:'
      },
      label: 'This business is frozen'
    },
    goodstanding: {
      content: 'The most common reason a business is not in good standing is an overdue annual report. Any outstanding annual reports must be filed to bring the business back into good standing.',
      standingDueToLiquidation: 'Any outstanding Liquidation Reports must be filed to bring the business back into good standing.',
      contentExtra: {
        default: 'If further action is required, please contact BC Registry Services:'
      },
      label: 'This business is not in good standing'
    },
    liquidation: {
      content: 'This {entityType} is undergoing liquidation. The next liquidation report is due on {date}.',
      contentExtra: {
        default: 'For assistance, please contact BC Registry Services:'
      },
      label: 'This {entityType} is in the process of liquidation'
    },
    missinginfo: {
      content: 'BC Registries is missing information about your business (e.g., business start date, nature of business, business address, etc.). Please contact BC Registries to input any missing business information. Missing information must be entered before you can file changes or dissolve this business.',
      contentExtra: {
        default: 'If further action is required, please contact BC Registry Services:'
      },
      label: 'Missing Information'
    },
    receivership: {
      content: 'A Receiver or Receiver Manager has been appointed and filed against this company.',
      contentExtra: {
        default: 'For assistance, please contact BC Registry Services:'
      },
      label: 'Receiver/Receiver Manager filed against this company'
    },
    transitionrequired: {
      content: 'A new {italicStart}Business Corporations Act{italicEnd} came into effect while this business was dissolved. To restore good standing, transition this business so that it operates under this new legislation.',
      contentExtra: {
        default: 'If you don’t file a post restoration transition application within a year of your restoration date, this business will be dissolved.'
      },
      label: 'This business is not in good standing'
    }
  },
  businessConfig: {
    /* Configured text based on legal type */
    corp: {
      /* BC, BEN, C, CBEN, CC, CCC, CUL, ULC */
      act: 'Business Corporations',
      entityTitle: 'Company'
    },
    CP: {
      act: 'Cooperative Association',
      entityTitle: 'Cooperative Association'
    },
    GP: {
      act: 'Partnership',
      entityTitle: 'General Partnerships'
    },
    SP: {
      act: 'Partnership',
      entityTitle: 'Sole Proprietorship'
    }
  },
  connect: {
    breadcrumb: {
      default: 'BC Registries and Online Services' // default breadcrumb item text - will be shown before breadcrumbs have been set
    },
    header: {
      title: 'BC Registries and Online Services' // header component title text
    }
  },
  /* Common translations only */
  contactInfo: {
    tollFree: {
      href: 'tel:+1-877-526-1526',
      title: 'Canada and U.S. Toll Free:',
      value: '1-877-526-1526'
    },
    victoriaOffice: {
      href: 'tel:+1-250-387-7848',
      title: 'Victoria Office:',
      value: '250-387-7848'
    },
    email: {
      href: "mailto:bcregistries{'@'}gov.bc.ca",
      title: 'Email:',
      value: "BCRegistries{'@'}gov.bc.ca"
    },
    hours: {
      title: 'Hours of Operation:',
      value: 'Monday to Friday, 9:00am - 4:00pm Pacific Time'
    },
    // shown when app.config businessHelpContact is 'maximus'
    maximus: {
      tollFree: {
        href: 'tel:+1-877-370-1033',
        value: '1-877-370-1033'
      },
      victoriaOffice: {
        href: 'tel:+1-250-370-1033',
        value: '1-250-370-1033'
      },
      hours: {
        value: 'Monday to Friday, 8:30am - 4:30pm Pacific Time'
      }
    }
  },
  documentUpload: {
    label: 'Upload File',
    acceptedFiles: 'Accepted file types:',
    maxFileSize: 'Max file size',
    noDocumentsDescription: 'No documents have been uploaded. Please upload the required document.',
    dragAndDropLabel: 'or drag and drop files here',
    uploadOf: 'Upload of',
    uploadFailed: 'Upload of {name} failed: {error}',
    uploading: 'Uploading...'
  },
  draftRebase: {
    action: {
      added: '{entity} added',
      modified: '{entity} modified',
      removed: '{entity} deleted'
    },
    alert: {
      title: 'BC Registries staff have made the following modifications to the company information:',
      titleUnknownBase: 'We could not determine whether BC Registries staff modified the company information since this draft was started.',
      footer: 'Staff modifications may overwrite changes you have made to your draft.',
      footerReview: 'Carefully review the information before submitting.'
    },
    section: {
      business: 'Business Information',
      courtOrders: 'Court Orders',
      nameTranslations: 'Name Translations',
      offices: 'Offices',
      parties: 'People and Roles',
      resolutions: 'Resolution Dates',
      shareClasses: 'Share Structure'
    }
  },
  modal: {
    error: {
      business: {
        contact: {
          400: {
            title: 'Page Not Found',
            description: 'We cannot display this information right now. Please try refreshing the page. If this problem continues, please contact us for help.'
          },
          401: {
            title: 'Access Restricted',
            description: 'You don’t have permission to access this business. Go to your business registry page to request access to this business.'
          },
          403: {
            title: 'Access Restricted',
            description: 'You don’t have permission to access this business. Go to your business registry page to request access to this business.'
          },
          404: {
            title: 'Invalid Link',
            description: 'The link you entered is invalid. To access this business, try searching for it on your business registry page.'
          },
          500: {
            title: 'Page Not Found',
            description: 'We cannot display this information right now. Please try refreshing the page. If this problem continues, please contact us for help.'
          },
          503: {
            title: 'Page Not Found',
            description: 'We cannot display this information right now. Please try refreshing the page. If this problem continues, please contact us for help.'
          },
          undefined: {
            title: 'Unable to retrieve business contact information',
            description: 'We are currently unable to retrieve the business contact. Please try again later.'
          }
        },
        init: {
          400: {
            title: 'Page Not Found',
            description: 'We cannot display this information right now. Please try refreshing the page. If this problem continues, please contact us for help.'
          },
          401: {
            title: 'Session Expired',
            description: "It looks like you've been inactive for a while and your session has expired. Log in again to continue."
          },
          403: {
            title: 'Access Restricted',
            description: 'You don’t have permission to access this business. Go to your business registry page to request access to this business.'
          },
          404: {
            title: 'Invalid Link',
            description: 'The link you entered is invalid. To access this business, try searching for it on your business registry page.'
          },
          500: {
            title: 'Page Not Found',
            description: 'We cannot display this information right now. Please try refreshing the page. If this problem continues, please contact us for help.'
          },
          503: {
            title: 'Page Not Found',
            description: 'We cannot display this information right now. Please try refreshing the page. If this problem continues, please contact us for help.'
          },
          undefined: {
            title: 'Unable to retrieve business information',
            description: 'We are currently unable to retrieve this business. Please try again later.'
          }
        },
        ledger: {
          undefined: {
            title: 'Unable to retrieve business ledger',
            description: 'We are currently unable to retrieve the business ledger information. Please try again later.'
          }
        },
        parties: {
          400: {
            title: 'Page Not Found',
            description: 'We cannot display this information right now. Please try refreshing the page. If this problem continues, please contact us for help.'
          },
          401: {
            title: 'Access Restricted',
            description: 'You don’t have permission to access this business. Go to your business registry page to request access to this business.'
          },
          403: {
            title: 'Access Restricted',
            description: 'You don’t have permission to access this business. Go to your business registry page to request access to this business.'
          },
          404: {
            title: 'Invalid Link',
            description: 'The link you entered is invalid. To access this business, try searching for it on your business registry page.'
          },
          500: {
            title: 'Page Not Found',
            description: 'We cannot display this information right now. Please try refreshing the page. If this problem continues, please contact us for help.'
          },
          503: {
            title: 'Page Not Found',
            description: 'We cannot display this information right now. Please try refreshing the page. If this problem continues, please contact us for help.'
          },
          undefined: {
            title: 'Page Not Found',
            description: 'We cannot display this information right now. Please try refreshing the page. If this problem continues, please contact us for help.'
          }
        }
      },
      documentDownload: {
        undefined: {
          title: 'Unable to Download Documents',
          description: 'We are currently unable to retrieve this document. Please try again later.'
        }
      },
      filing: {
        init: {
          401: {
            title: 'Session Expired',
            description: "It looks like you've been inactive for a while and your session has expired. Log in again to continue."
          },
          403: {
            title: 'Access Restricted',
            description: 'You don’t have permission to access this business. Go to your business registry page to request access to this business.'
          },
          404: {
            title: 'Invalid Link',
            description: 'The link you entered is invalid. To access this business, try searching for it on your business registry page.'
          },
          undefined: {
            title: 'Page Not Found',
            description: 'We cannot display this information right now. Please try refreshing the page. If this problem continues, please contact us for help.'
          }
        },
        getDraft: {
          undefined: {
            title: 'Page not found',
            description: 'We cannot display this page right now. Try refreshing the page or go back to the main page of this business.'
          }
        },
        getDraftChanges: {
          undefined: {
            title: 'Unable to load draft',
            description: 'We could not check for changes made to this business since this draft was saved. Try refreshing the page or go back to the main page of this business.'
          }
        },
        submit: {
          400: {
            title: 'Invalid Submission',
            description: 'There was an issue with the data submitted. Please review the form and try again.'
          },
          401: {
            title: 'Permission Denied',
            description: 'You do not have permission to perform this action for this business.'
          },
          403: {
            title: 'Permission Denied',
            description: 'You do not have permission to perform this action for this business.'
          },
          404: {
            title: 'Business Not Found',
            description: 'This business could not be found in our records.'
          },
          422: {
            title: 'Invalid Submission',
            description: 'There was an issue with the data submitted. Please review the form and try again.'
          },
          500: {
            title: 'An Error Occurred',
            description: "We couldn't complete your request due to an internal error. Please try again later."
          },
          undefined: {
            title: 'Unknown Error',
            description: 'An unknown error occured while trying to submit this filing, please try again later.'
          }
        },
        notAllowed: {
          undefined: {
            title: 'Page not available',
            description: 'This page is not available for this business. Check that your business type hasn’t changed and if any drafts or tasks are waiting to be completed.'
          }
        },
        notAvailable: {
          title: 'Page not available',
          description: 'This filing is not available for this type of business. If you believe this is an error, please contact support.'
        }
      }
    },
    draftRebase: {
      stale: {
        title: 'Unable to Submit Changes',
        description: 'The information for this business has been changed by another user. You will need to review the changes.'
      }
    },
    padConfirmationPeriod: {
      undefined: {
        title: 'PAD Account in Confirmation Period',
        description: 'This account will not be able to perform any PAD transactions until the mandatory (3) day confirmation period has ended. Until then you may continue to pay using credit card.'
      }
    },
    removeSupportingDocs: {
      title: 'Remove Supporting Documents',
      description: 'Unchecking this box will remove the supporting documents already uploaded.'
    },
    removeShareSeries: {
      title: 'Remove Share Series',
      removeRorDescription: 'This share class has one or more share series. If you remove the special rights and restrictions of this share class, all associated share series will be removed.',
      changeMaxSharesDescription: 'To change the maximum number of shares in this class, all associated share series will be removed. Alternatively, you can cancel this action and change your series to have a maximum number.'
    },
    removeClassWithSeries: {
      title: 'Remove Share Class with Series',
      description: 'This share class has one or more share series. Removing this share class will also remove any associated share series.'
    },
    resetDirectorList: {
      title: 'Reset Director List',
      description: 'Changing the date will reset your director list. Any changes you have made will be lost.'
    },
    unsavedChanges: {
      title: 'Unsaved changes',
      description: 'You have unsaved changes. Are you sure you want to exit your filing?'
    },
    unsupportedCurrencyType: {
      title: 'Update Your Currency Type',
      description: "To add a new series, you'll need to update this share class to a supported currency."
    }
  },
  label: {
    agmDetail: 'AGM Detail',
    APPROVED: 'APPROVED',
    DECLINED: 'DECLINED',
    actions: 'Actions',
    addDetail: 'Add Detail',
    adding: 'Adding',
    addingSeriesToClass: 'Adding Series to {name} Shares',
    addOfficeType: 'Add {type}',
    addSeries: 'Add Series',
    addShareClass: 'Add Share Class',
    addShareSeries: 'Add Share Series',
    addSupportingDocuments: 'Add supporting documents',
    addSubject: 'Add {subject}',
    addNameTranslation: 'Add Name Translation',
    alerts: 'Alerts',
    alterationComplete: 'Alteration Complete',
    alterationPending: 'Alteration Pending',
    amalgamation: 'Amalgamation',
    amalgamations: 'Amalgamations',
    amalgamationOutComplete: 'Amalgamation Out Complete',
    amalgamationStatement: 'Amalgamation Statement',
    appointedBy: 'Appointed by',
    associatedFiling: 'Associated Filing',
    authorization: 'Authorization',
    back: 'Back',
    bcRegistriesContactInformation: 'BC Registries Contact Information',
    bcRegistriesDashboard: 'BC Registries Dashboard',
    bcRegistriesStaff: 'BC Registries Staff',
    bcOnLine: 'BC OnLine',
    bcOnLineAccountNumber: 'BC OnLine Account Number',
    bootstrapComplete: '{name} Complete',
    britishColumbia: 'British Columbia',
    business: 'Business',
    businessFullNameInHomeJurisdiction: 'Business’ full legal name in home jurisdiction',
    businessName: 'Business Name',
    byTheCompany: 'By the Company',
    byTheCourt: 'By the Court',
    businessNumber: 'Business Number',
    businessType: 'Business Type',
    canadian: 'Canadian',
    cancel: 'Cancel',
    cancelUploadOfFilename: 'Cancel upload of {filename}',
    cashOrCheque: 'Cash or Cheque',
    ceasedSubject: 'Ceased {subject}',
    ceasedDirectors: 'Ceased Directors',
    certify: 'Certify',
    change: 'Change',
    changing: 'Changing',
    changeAddress: 'Change Address',
    changeCompanyNameToNumbered: 'Change the company name to {numberedName}',
    className: 'Class Name',
    classNameShares: 'Class Name [Shares]',
    clear: 'Clear',
    close: 'Close',
    correct: 'Correct',
    closeDetails: 'Close Details',
    companyName: 'Company Name',
    completingParty: 'Completing Party',
    completingPartyConfirmation: 'Completing Party Confirmation',
    confirm: 'Confirm',
    confirmAuthorization: 'Confirm Authorization',
    continuationPending: 'Continuation Pending',
    continuationOutComplete: 'Continuation Out Complete',
    continueToPayment: 'Continue to Payment',
    courtOrder: 'Court Order',
    courtOrderDetail: 'Court Order Detail',
    courtOrderDetails: 'Court Order Details',
    courtOrderDetailsOpt: 'Court Order Details (Optional)',
    courtOrderDocumentUpload: 'Court Order Document Upload',
    courtOrders: 'Court Orders',
    courtOrderAndPoa: 'Court Order and Plan of Arrangement',
    courtOrdersPlanofArrangement: 'Court Orders/Plan of Arrangement',
    courtOrderNo: 'Court Order #',
    courtOrderNumber: 'Court Order Number',
    courtOrderNumberIfExists: 'Court Order Number (Required if one exists)',
    corpNum: 'Corporate Number',
    corpNumHomeJurisdiction: 'Corporate number in home jurisdiction',
    correcting: 'Correcting',
    correctingItemName: 'Correcting {name}',
    currency: 'Currency',
    currentCustodians: 'Current Custodians',
    currentDirectors: 'Current Directors',
    currentLiquidators: 'Current Liquidators',
    currentReceivers: 'Current Receivers',
    custodian: 'Custodian',
    custodians: 'Custodians',
    date: 'Date',
    dateOfAmalgamationOut: 'Date Of Amalgamation Out',
    dateOfContinuationOut: 'Date Of Continuation Out',
    datNumber: 'DAT Number',
    delete: 'Delete',
    deliveryAddress: 'Delivery Address',
    deliveryAddressSameAsMailing: 'Delivery Address same as Mailing Address',
    detail: 'Detail',
    details: 'Details',
    dismiss: 'Dismiss',
    dismissError: 'Dismiss Error',
    documents: 'Documents',
    documentUpload: 'Document Upload',
    documentUploadOpt: 'Document Upload (Optional)',
    filingDetail: 'Filing Detail',
    director: 'Director',
    directors: 'Directors',
    dissolutionCompleted: 'Dissolution Completed',
    documentDelivery: 'Document Delivery',
    documentId: 'Document ID',
    documentIdOpt: 'Document ID (Optional)',
    done: 'Done',
    download: 'Download',
    downloadAll: 'Download All',
    edit: 'Edit',
    editing: 'Editing',
    editingItemName: 'Editing {name}',
    editOffice: 'Edit Office',
    editShareClass: 'Edit Share Class',
    editShareSeries: 'Edit Share Series',
    editTheCompanyName: 'Edit the company name',
    effectiveDate: 'Effective Date',
    effectiveDateRange: 'Effective Date(s)',
    effectiveDates: 'Effective Dates',
    email: 'Email',
    emailAddress: 'Email Address',
    emailAddressOpt: 'Email Address (Optional)',
    endDate: 'End Date',
    enterEmailAddress: 'Enter an Email Address',
    enterNameInNewJurisdiction: 'Enter name in new jurisdiction',
    enterNameInPreviousJurisdiction: 'Enter name in previous jurisdiction',
    enterNumberInPreviousJurisdiction: 'Enter number in previous jurisdiction',
    enterOrSelectDate: 'Enter or Select Date',
    enterOrSelectEffectiveDate: 'Enter or Select an Effective Date',
    enterTheExproNumber: 'Enter the extraprovincial number',
    enterTheNrNumber: 'Enter the NR Number',
    exitWithoutSaving: 'Exit Without Saving',
    extensionOfLimitedRestoration: 'Extension of Limited Restoration',
    expiryDate: 'Expiry Date',
    exproNumberInBc: 'Extraprovincial Registration Number in B.C.',
    federal: 'Federal',
    FILED: 'FILED',
    FILEDANDPAID: 'FILED AND PAID',
    FILEDANDPENDING: 'FILED AND PENDING',
    FUTUREEFFECTIVEFILING: 'FUTURE EFFECTIVE FILING',
    firstName: 'First Name',
    filedAndPending: 'Filed and Pending',
    fileAndPay: 'File and Pay',
    fileNow: 'File Now',
    filing: 'Filing',
    filingNameUnavailable: 'Filing Name Unavailable',
    filingPending: 'Filing Pending',
    filingPursuantToPlanOfArrangement: 'This filing is pursuant to a Plan of Arrangement',
    folioNumberOpt: 'Folio Number (Optional)',
    folioOrRefNumber: 'Folio or Reference Number',
    folioOrRefNumberOpt: 'Folio or Reference Number (Optional)',
    futureEffectiveDate: 'Future Effective Date',
    foreign: 'Foreign',
    goBack: 'Go Back',
    goToBRD: 'Go to Business Registry Dashboard',
    goToMyBusinessRegistry: 'Go to My Business Registry',
    helpWithFolioOrRefNumbers: 'Help with Folio or Reference Numbers',
    helpWithResolutionsOrCourtOrders: 'Help with Resolutions or Court Orders',
    hideDocuments: 'Hide Documents',
    hideHelp: 'Hide Help',
    hideHelpWithResolutionsOrCourtOrders: 'Hide Help with Resolutions or Court Orders',
    history: 'History',
    homeJurisdiction: 'Home Jurisdiction',
    identifyingNumber: 'Identifying Number',
    incorporation: 'Incorporation',
    incorporationDate: 'Incorporation Date',
    incorporationNumber: 'Incorporation Number',
    incorporationPending: 'Incorporation Pending',
    individualPerson: 'Individual Person',
    international: 'International',
    jurisdiction: 'Jurisdiction',
    keepEditing: 'Keep Editing',
    lastName: 'Last Name',
    legalName: 'Legal Name',
    legalNameOfAuthorizedPerson: 'Legal name of authorized person',
    legalNameOfCompletingParty: 'Legal name of completing party',
    limitedRestorationPeriod: 'Limited Restoration Period',
    liquidator: 'Liquidator',
    liquidators: 'Liquidators',
    loading: 'Loading',
    logIn: 'Log In',
    mailingAddress: 'Mailing Address',
    mailingAddressOrJurisdiction: 'Mailing Address or Jurisdiction',
    makeChanges: 'Make Changes',
    manageDocumentRecord: 'Manage Document Record',
    maxNumberOfShares: 'Maximum Number of Shares',
    middleName: 'MiddleName',
    middleNameOpt: 'Middle Name (Optional)',
    moreActions: 'More Actions',
    moveDown: 'Move Down',
    moveUp: 'Move Up',
    myBusinessRegistry: 'My Business Registry',
    myStaffBusinessRegistry: 'My Staff Business Registry',
    name: 'Name',
    nameInNewJurisdiction: 'Name in new Jurisdiction',
    nameInPreviousJurisdiction: 'Name in previous Jurisdiction',
    nameTranslation: 'Name Translation',
    nameTranslations: 'Name Translation(s)',
    newJurisdiction: 'New Jurisdiction',
    next: 'Next',
    no: 'No',
    none: 'None',
    noShareClasses: 'No Share Classes',
    notAvailable: 'Not Available',
    notEntered: 'Not Entered',
    noFee: 'No Fee',
    noticeOfWithdrawalForm: 'Notice of Withdrawal Form',
    noMaximum: 'No Maximum',
    noParValue: 'No Par Value',
    noCeasedSubject: 'No Ceased {subject}',
    noSubjectAddedYet: 'No {subject} added yet.',
    numberedAmalgamatedCompany: 'Numbered Amalgamated Company',
    office: 'Office',
    offices: 'Offices',
    officer: 'Officer',
    officers: 'Officers',
    PAID: 'PAID',
    parValue: 'Par Value',
    payment: 'Payment',
    PAYMENTCOMPLETED: 'PAYMENT COMPLETED',
    PENDING: 'PENDING',
    PENDINGSTAFFREVIEW: 'PENDING STAFF REVIEW',
    pacificTime: 'Pacific time',
    personOrOrgName: 'Person or Business Name',
    personsName: "Person's Name",
    phone: 'Phone',
    phoneNumber: 'Phone Number',
    planOfArrangement: 'Plan of Arrangement',
    preExistingCompanyProvisions: 'Pre-existing Company Provisions',
    preExistingCompanyProvisionsApplyToCompany: 'The Pre-existing Company Provisions apply to this company',
    formerly: 'Formerly',
    preferredName: 'Preferred Name',
    preferredNameOpt: 'Preferred Name (Optional)',
    previousDates: 'Previous Dates',
    previousJurisdiction: 'Previous Jurisdiction',
    previousResolutionOrCourtOrderDatesRegardingShares: 'Previous Resolution or Court Order Dates Regarding Shares',
    priorityStaffPay: 'Priority (Add $100.00)',
    processing: 'Processing',
    pursuantToPlanOfArrangement: 'Pursuant to a Plan of Arrangement',
    receiver: 'Receiver',
    receivers: 'Receivers',
    recognitionDateAndTime: 'Recognition Date and Time',
    registerCorrectionForm: 'Register Correction Form',
    registeredOfficeContactInformation: 'Registered Office Contact Information',
    REJECTED: 'REJECTED',
    refreshPage: 'Refresh Page',
    removeDocuments: 'Remove Documents',
    removeSeries: 'Remove Series',
    registration: 'Registration',
    registrationDate: 'Registration Date',
    registrationNumber: 'Registration Number',
    remove: 'Remove',
    requestACopy: 'Request a Copy',
    requestType: 'Request Type',
    resetDirectors: 'Reset Directors',
    resolutionOrCourtOrderDate: 'Resolution or Court Order Date',
    resolutionsOrCourtOrdersRegardingShares: 'Resolutions or Court Orders Regarding Shares',
    retrieveBusinessInformation: 'Retrieve Business Information',
    returnToMyBusiness: 'Return to My Business',
    reviewChanges: 'Review Changes',
    roles: 'Roles',
    routingSlipNumber: 'Routing Slip Number',
    sameAsDeliveryAddress: 'Same as Delivery Address',
    sameAsMailingAddress: 'Same as Mailing Address',
    save: 'Save',
    saveResumeLater: 'Save and Resume Later',
    selectDate: 'Select Date',
    selectBusinessType: 'Select Business Type',
    startDate: 'Start Date',
    selectHomeJurisdiction: 'Select Home Jurisdiction',
    seriesNameShares: 'Series Name [Shares]',
    selectNewJurisdiction: 'Select New Jurisdiction',
    selectPreviousJurisdiction: 'Select Previous Jurisdiction',
    shareClass: 'Share Class',
    shareClasses: 'Share Classes',
    shareClassHasRightsOrRestrictions: 'This share class has special rights or restrictions',
    shareClassOrSeriesName: 'Name of Share Class or Series',
    shares: 'Shares',
    shareSeries: 'Share Series',
    shareStructure: 'Share Structure',
    showAll: 'Show All',
    showLess: 'Show Less',
    seriesName: 'Series Name',
    staffDashboard: 'Staff Dashboard',
    staffPayment: 'Staff Payment',
    status: 'Status',
    specialRightsOrRestrictions: 'Special Rights or Restrictions',
    submit: 'Submit',
    supportingDocuments: 'Supporting Documents',
    supportingDocumentsUpload: 'Supporting Documents Upload',
    undo: 'Undo',
    text: 'Text',
    to: 'to',
    unknown: 'Unknown',
    unknownCompany: 'Unknown Company',
    uploadCourtOrder: 'Upload Court Order',
    uploadDocuments: 'Upload Documents',
    uploadedCourtOrders: 'Uploaded Court Orders',
    uploadedSupportingDocs: 'Uploaded Supporting Documents',
    uploadFailed: 'Upload Failed',
    uploadFiles: 'Upload Files',
    uploading: 'Uploading',
    useDefaultFolio: 'Use Default Folio or Reference Number: {folio}',
    useNewNrNumber: 'Use a new name request number',
    useTransactionFolio: 'Enter a different number for this transaction only',
    useTheCorporationNumberAsTheName: 'Use the incorporation number {boldStart}{corpnum}{boldEnd} as the name',
    newNameRequestNumber: 'New Name Request Number',
    viewAndChangeBusinessInfo: 'View and Change Business Information',
    viewDetails: 'View Details',
    viewDocuments: 'View Documents',
    voluntaryDissolutionPending: 'Voluntary Dissolution Pending',
    withCourtApproval: 'With Court Approval',
    withoutCourtApproval: 'Without Court Approval',
    WITHDRAWN: 'WITHDRAWN',
    yes: 'Yes',
    yourCompany: 'Your Company'
  },
  /* Mappings here are based from the FilingType enum */
  filingName: {
    adminFreeze: 'Freeze Business',
    adminUnfreeze: 'Unfreeze Business',
    agmExtension: 'AGM Extension',
    agmLocationChange: 'AGM Location Change',
    alteration: 'Alteration',
    amalgamationApplication: {
      horizontal: 'Amalgamation Application Short-form (Horizontal)',
      regular: 'Amalgamation Application (Regular)',
      vertical: 'Amalgamation Application Short-form (Vertical)',
      undefined: 'Amalgamation Application'
    },
    amalgamationOut: 'Amalgamation Out',
    annualReport: 'Annual Report {year}',
    changeOfAddress: 'Address Change',
    changeOfCompanyInfo: 'Company Information Change',
    changeOfDirectors: 'Director Change',
    changeOfName: 'Legal Name Change',
    changeOfOfficers: 'Officer Change',
    changeOfReceivers: 'Change of Receivers',
    changeOfRegistration: 'Change of Registration',
    consentAmalgamationOut: 'Consent to Amalgamation Out',
    consentContinuationOut: 'Consent to Continuation Out',
    continuationAuthorization: 'Continuation Authorization',
    continuationIn: 'Continuation Application',
    continuationOut: 'Continuation Out',
    conversion: 'Record Conversion',
    correction: 'Correction',
    courtOrder: 'Court Order',
    dissolution: {
      administrative: 'Administrative Dissolution',
      involuntary: 'Involuntary Dissolution',
      voluntary: 'Voluntary Dissolution',
      undefined: 'Dissolution'
    },
    dissolved: 'Involuntary Dissolution',
    incorporationApplication: 'Incorporation Application',
    noticeOfWithdrawal: 'Notice of Withdrawal',
    putBackOff: 'Put Back Off',
    putBackOn: 'Put Back On',
    registrarsNotation: "Registrar's Notation",
    registrarsOrder: "Registrar's Order",
    registration: 'Registration',
    restoration: {
      limitedRestorationToFull: 'Limited Restoration to Full',
      limitedRestorationExtension: 'Limited Restoration Extension',
      fullRestoration: 'Full Restoration',
      limitedRestoration: 'Limited Restoration',
      undefined: 'Restoration Application'
    },
    reviewImportedData: 'Review Migrated Information',
    specialResolution: 'Special Resolution',
    transition: 'Transition Application',
    undefined: 'Unknown'
  },
  /* Mappings here are based from the FilingType enum */
  filingText: {
    agmExtension: 'The AGM date has been extended to {date}.'
  },
  nameRequestAction: {
    /* Mappings here are based from the NrRequestActionCode enum */
    // FUTURE: fill these out as needed
    AML: 'Amalgamation | an Amalgamation',
    CHG: 'Change of Name | a Change of Name',
    CNV: 'Alteration | an Alteration',
    MVE: 'Continuation In | a Continuation In',
    NEW: 'New Business | a New Business',
    REH: 'Restoration | a Restoration'
  },
  nameRequestState: {
    APPROVED: 'Approved',
    CANCELLED: 'Cancelled',
    COMPLETED: 'Completed',
    CONDITIONAL: 'Conditional',
    CONDITION: 'Condition',
    CONSUMED: 'Consumed',
    DRAFT: 'Draft',
    EXPIRED: 'Expired',
    HISTORICAL: 'Historical',
    HOLD: 'Hold',
    INPROGRESS: 'In Progress',
    PENDING_PAYMENT: 'Pending Payment',
    REFUND_REQUESTED: 'Refund Requested',
    REJECTED: 'Rejected',
    NRO_UPDATING: 'Name Request Updating'
  },
  officeType: {
    registeredOffice: 'Registered Office',
    recordsOffice: 'Records Office',
    businessOffice: 'Business Office',
    liquidationRecordsOffice: 'Liquidation Records Office',
    custodialOffice: 'Custodial Office'
  },
  /* Mappings here are based from the RoleTypeUi enum */
  roleType: {
    APPLICANT: 'Applicant',
    ASSISTANT_SECRETARY: 'Assistant Secretary',
    CEO: 'Chief Executive Officer',
    CFO: 'Chief Financial Officer',
    CHAIR: 'Chair',
    COMPLETING_PARTY: 'Completing Party',
    CUSTODIAN: 'Custodian',
    DIRECTOR: 'Director',
    INCORPORATOR: 'Incorporator',
    LIQUIDATOR: 'Liquidator',
    OFFICER: 'Officer',
    OTHER: 'Other Office(s)',
    PRESIDENT: 'President',
    PARTNER: 'Partner',
    PROPRIETOR: 'Proprietor',
    RECEIVER: 'Receiver',
    SECRETARY: 'Secretary',
    TREASURER: 'Treasurer',
    VICE_PRESIDENT: 'Vice President'
  },
  /* Reasons shown beside the business state badge, mirrors business-dashboard-ui filing.name/filing.reason */
  stateReason: {
    amalgamation: 'Amalgamation',
    continuationOut: 'Continuation Out',
    dissolutionAdministrative: 'Administrative Dissolution',
    dissolutionFirm: 'Dissolution',
    dissolutionInvoluntary: 'Dissolved for Failure to File',
    dissolutionVoluntary: 'Voluntary Dissolution',
    unknown: 'Unknown',
    undefined: 'Unknown'
  },
  text: {
    agmExtensionInReview: 'BC Registries staff will review your submission and email you the outcome within 5 business days.',
    addressChange: 'address change',
    addNameTranslation: 'Add name translations if your company uses translations of its name outside of Canada.',
    alteration: 'alteration',
    alterationWasSuccessfullyAlteredToTypeOn: '{name} was successfully altered from a {fromLegalType} to a {toLegalType} on',
    amalgamateOut: 'amalgamate out',
    amalgamation: 'amalgamation',
    at1159PacificTime: 'at 11:59 pm Pacific time',
    certifyDescription: 'Certify your authorization to complete and submit this filing. The name of the person submitting this filing will be displayed in the history of filings for this {entityType}.',
    certifyIsAuthorized: 'I certify that the information provided is correct and that I am authorized to submit this filing on behalf of the {entitytype}.',
    completeYourFilingToDisplay: 'Complete your filing to display',
    completingPartyConfirmationDescription: 'The following information must be confirmed before submitting this filing.',
    completingPartyConfirmBullets: [
      'the property, rights and interest of the company continue to be the property, rights and interests of the continued corporation,',
      'the continued corporation continues to be liable for the obligations of the company,',
      'an existing cause of action, claim or liability to prosecution is unaffected,',
      'a legal proceeding being prosecuted or pending by or against the company may be prosecuted or its prosecution may be continued, as the case may be, by or against the continued corporation, and',
      'a conviction against, or a ruling, or judgment in favour of or against, the company may be enforced by or against the continued corporation.'
    ],
    completingPartyConfirmLeadIn: 'I, {boldStart}{name}{boldEnd}, the completing party, confirm that the laws of the foreign jurisdiction to which the continued corporation will be subject provide, in effect, for the following:',
    confirmAuthorizationDescription: 'Confirm your authorization to complete and submit this filing. The name of the person submitting this filing will be displayed in the history of filings for this {entityType}.',
    confirmAuthorizationDescriptionStaff: 'Confirm the completing party’s authorization to complete and submit this filing. The name of the person submitting this filing will be displayed in the history of filings for this {entityType}.',
    confirmAuthorizationIsAuthorized: 'I confirm that the information provided is correct and that I am authorized to submit this filing on behalf of the {entitytype}.',
    confirmAuthorizationIsAuthorizedStaff: '{completingParty} confirms that the information provided is correct and that they are authorized to submit this filing on behalf of the {entityType}.',
    confirmLegalNameChange: 'I confirm this person legally changed their name and that they remain the same person.',
    continuation: 'continuation',
    continueOut: 'continue out',
    courtOrderNumberHint: 'Court Order Number is required if one exists or if this filing is pursuant to a Plan of Arrangement.',
    courtOrdersHaveBeenFiled: 'Court order(s) have been filed on this company. Review the filing history for impacts to business information.',
    correctTyposCompanyName: 'Correct typographical errors in the existing company name.',
    correctionForRegistrationFiledOn: 'Correction for Registration filed on {date}',
    currencyOtherNotSupported: '{boldStart}Currency Update:{boldEnd} The currency option “Other” is no longer supported in the new BC Registries system. Please select a valid currency from the dropdown list.',
    currentCourtOrderFile: 'Current Court Order File: {filename}',
    dateToCurrent: '{date} to current',
    detailDescription: 'Enter a Detail that will appear on the ledger for this entity.',
    directorWarningBcResidency: 'At least one director must be a resident of British Columbia.',
    directorWarningCanadianResidency: 'The majority of directors must be residents of Canada.',
    directorWarningMinCount: 'This business must have at least {count} director. | This business must have at least {count} director. | This business must have at least {count} directors.',
    dissolution: 'dissolution',
    dissolutionCompletedFirm: 'The statement of dissolution for {entitytitle} {name} was successfully submitted on {boldStart}{submitteddate}{boldEnd} with dissolution date of {boldStart}{dissolutiondate}{boldEnd}. The {entitytitle} has been struck from the register and dissolved, and ceased to be a registered {entitytitle} under the {acttitle} Act.',
    dissolutionCompletedNonFirm: 'The {entitytitle} {name} was successfully {boldStart}dissolved on {effectivedate}{boldEnd}. The {entitytitle} has been struck from the register and dissolved, and ceased to be a registered {entitytitle} under the {acttitle} Act.',
    documentDeliveryDescription: 'Copies of the transition documents will be sent to the email addresses listed below.',
    documentIdDescription: 'Enter the 8-digit Document ID number, also referred to as the barcode number. If you do not have one, leave the field empty to generate a Document ID upon submission.',
    effectiveAsOf: 'EFFECTIVE as of',
    enterDateResolutionChangedShares: 'Enter the date of the resolution or court order that altered the company’s share structure.',
    exampleNR1234567: 'Example: NR 1234567',
    expiredConsent: 'This consent is expired. Please resubmit the {name} application for authorization to become a foreign corporation.',
    FiledBySubmitterOn: 'Filed by {submitter} on',
    filedBySubmitterOn: 'filed by {submitter} on',
    filing: 'filing',
    filingAvailableOnPaperOnly: 'This filing is available on paper only. To request copies of paper documents, contact BC Registry Services.',
    filingDateWillBeDate: 'The {filing} date and time for {name} will be {boldStart}{date}{boldEnd}.',
    filingWillTakeEffectOnDate: 'The {filing} will take effect on {boldStart}{date}{boldEnd}.',
    finishTaskBeforeOtherChanges: 'Finish this task before making other changes.',
    folioDefaultDescription: 'This number will appear on your receipt and will be linked to this transaction. It is meant for your own tracking purposes.',
    folioDescription: 'You can use a unique reference number to help keep your transactions organized. This number is meant for your own tracking purposes.',
    folioHelp: {
      title: 'Folio or Reference Number',
      noFolio: {
        q1: 'What is a folio or reference number?',
        a1: 'A folio or reference number is a custom number you can create to help organize and track your transactions. This number is meant for your own tracking purposes.',
        q2: 'Where does this number appear?',
        a2: 'The folio or reference number will be printed on the receipt for this transaction. This number will also display next to this transaction under the transaction history list.',
        q3: 'Is there a way to use the same number for all transactions related to this business?',
        a3: 'Yes. You can add a number that will display on all transactions related to this business by going to the {link} page and adding a default folio or reference number.'
      },
      withFolio: {
        q1: 'What is a default folio or reference number?',
        a1: 'A folio or reference number is a custom number you can create to help organize and track your transactions. It is meant for your own tracking purposes. A default folio or reference number appears on all receipts for this business. This number will also display next to each transaction for this business under the transaction history list.',
        q2: 'What if I enter a different number for this transaction only?',
        a2: 'The number that you enter will appear on the receipt for this transaction only. Your default folio or reference number won\'t be affected.',
        q3: 'How do I change my default folio or reference number?',
        a3: 'Go to the {link} page to change your default folio or reference number.'
      }
    },
    folioReceiptDescription: 'This number will appear on your receipt and will be linked to this transaction.',
    formatYYYYMMDD: 'Format: YYYY-MM-DD',
    haspreferredName: 'This person also has another name they prefer to use',
    ifThisIssueContinues: 'If this issue continues, please contact us.',
    incorporation: 'incorporation',
    indicateStatementForAmalgamation: 'Please indicate the statement applicable to this amalgamation.',
    itMayTake1hourToProcessFiling: 'It may take up to one hour to process this filing. If this issue persists, please contact us.',
    latinAlphabetOnly: 'Latin alphabet only. If the name uses another script, spell it phonetically in English or French.',
    legalNameChangeSpellingHint: 'To fix a spelling mistake in a name, submit a {link} to BC Registries.',
    limitedRestorationWasSuccessful: 'The Company {boldStart}{name}{boldEnd} was successfully restored and is active {boldStart}until {date} at 11:59 pm Pacific time{boldEnd}. At the end of the limited restoration period, the company will be automatically dissolved. If you require assistance to extend a limited restoration/reinstatement or wish to convert your restoration from a limited period to a full restoration, please contact BC Registry Services.',
    limitedRestorationExtensionWasSuccessful: 'The period of restoration was successfully extended and is active {boldStart}until {date}{boldEnd}. At the end of the extended limited restoration period, the company will be automatically dissolved. If you require assistance to extend a limited restoration/reinstatement or wish to convert your restoration from a limited period to a full restoration, please contact BC Registry Services.',
    noChangesToSave: 'There are no changes to save.',
    noChangesToSubmit: 'There are no changes to submit.',
    noDataToDisplay: 'No data to display',
    noDocumentsAvailable: 'No documents available',
    effectiveDateFormat: 'Format: YYYY-MM-DD (e.g., 2026-01-22)',
    effectiveDateRangeDescription: 'The dates the individual {boldStart}became and ceased{boldEnd} to be a {role}.',
    noLongerWishToFileWithdraw: ['If you no longer wish to file this {filing}, you must submit a', 'and a $20.00 fee to BC Registries. You must provide BC Registries with enough time to process the withdrawal before the effective date and time. If you withdraw this record, your filing fees will not be refunded.'],
    maxFileSizeAndAcceptedTypesDescription: 'Max file size {max}. Accepted file types: {types}.',
    maxNumberOfSharesHelp: 'Maximum number of shares in this class',
    moreInfoReadTheLink: 'For more information, read the {link}',
    offenceToMakeMisleadingStatement: '{boldStart}Note:{boldEnd} It is an offence to make a false or misleading statement in respect of a material fact in a record submitted to the Corporate Registry for filing. See section 427 of the {italicStart}Business Corporations Act{italicEnd}.',
    orDragAndDropFiles: 'or drag and drop files',
    paidButNotCompletedByRegistry: 'This {name} is paid, but the filing has not been completed by the Business Registry yet. Some filings may take longer than expected.',
    paidButStillBeingProcessed: 'This {name} is paid, but is still being processed. Refresh this page or come back later to check on the progress.',
    parValueHelp: 'Initial value of each share',
    pendingButNotCompletedByRegistry: 'Your submission is still being processed.',
    pendingButNotCompletedByRegistry1: 'Some submissions may take longer than usual to complete. If this issue continues, please contact us.',
    pleaseSubmitANewApplication: 'Please submit a new application if you’d like to continue your business into B.C.',
    preExistingCompanyProvisionsDescription: 'A pre-existing company is a company that was incorporated in British Columbia before March 29, 2004. The regulations within legislation contain provisions that apply to a pre-existing company. These provisions can be removed by filing a Notice of Alteration.',
    refreshScreenOrContact: 'Refresh this screen in a few minutes or you can come back later to check on the progress. If this issue persists, please contact us.',
    requiredToRetainDissolution: 'You are required to retain a copy of all the dissolution documents in your records book.',
    resolutionDateHelp: [
      'Since your share structure contains a class or series of shares with special rights or restrictions, you must have passed a resolution or have a court order to change your share structure.',
      '{boldStart}Note:{boldEnd} All changes must have the same Resolution or Court Order Date. To enter changes that occurred on multiple dates you must file and pay for each change separately.'
    ],
    reviewReasonsYourAgmExtensionWasDeclined: 'Review the reasons your AGM extension request was declined below:',
    reviewReasonsYourFilingWasRejected: 'Review the reasons your filing was rejected below',
    selectWayToCorrectName: 'Select one of the following ways to correct the company name:',
    seriesNameHelp: 'Only enter the series name. The word “Shares” will be added automatically.',
    shareNameHelp: 'Only enter the class name. The word “shares” will be added automatically.',
    shareStructureMustMatchCompanysCurrentState: 'The share structure must match exactly what is set out in the company’s current memorandum and articles.',
    SubmittedBySubmitterOn: 'Submitted by {submitter} on',
    submittedBySubmitterOn: 'submitted by {submitter} on',
    successfullyAmalgamated: '{name} has been successfully amalgamated.',
    successfullyContinuedIn: '{name} has been successfully continued in.',
    successfullyIncorporated: '{name} has been successfully incorporated.',
    successfullyRegistered: '{name} has been successfully registered.',
    systemCompletedProcessingFiling: 'The system has completed processing your filing. You can now retrieve the business information.',
    ThisCompany: 'This company',
    theCompanyWasSuccessfullyAmalgamatedOut: 'The Company {name} was successfully {boldStart}Amalgamated Out on {date}, to {foreignjurisdiction} under the name "{newname}"{boldEnd}. The Company has been struck from the register and ceased to be an incorporated company under the Business Corporations Act. You are required to retain a copy of all the Amalgamation Out documents in your records books.',
    theCompanyWasSuccessfullyContinuedOut: 'The Company {name} was successfully {boldStart}Continued Out on {date}, to {foreignjurisdiction} under the name "{newname}"{boldEnd}. This corporation is no longer a company in British Columbia under the {italicStart}Business Corporations Act{italicEnd}. You are required to retain a copy of all the Continuation Out documents in your records books.',
    thisCompany: 'this company',
    thisConsentToIsValidUntilDate: 'This consent to {name} to {foreignjurisdiction} is valid {boldStart}until {date}{boldEnd}.',
    undefinedStaffRejectionMessage: 'Staff rejection message unavailable',
    unknown: 'unknown',
    uploadMaxOneCourtOrder: 'Upload a maximum of one court order.',
    uploadOneOrMoreSupportingDocs: 'Upload one or more supporting documents.',
    withCourtApprovalDescription: 'This amalgamation has been approved by the court and a copy of the entered court order approving the amalgamation has been obtained and has been deposited in the records office of each of the amalgamating companies.',
    withoutCourtApprovalDescription: 'This amalgamation has been effected without court approval. A copy of all the required affidavits under section 277(1) have been obtained and the affidavit obtained from each amalgamating company’s records office.',
    withdrawnOn: 'WITHDRAWN on',
    youHaveNoBusinessLedger: 'You have no filing history',
    yourFilingsWillAppearHere: 'Your completed filings and transactions will appear here'
  },
  validation: {
    addSupportingDocsOrUncheck: 'Add Supporting Documents or uncheck the box above',
    addressCannotBePoBox: 'Address cannot be a PO Box',
    addressMustBeInBc: 'Address must be in British Columbia',
    addressMustBeInCanada: 'Address must be in Canada',
    amountMustBeGreaterThan: 'Amount must be greater than {count}',
    appointmentMethodRequired: 'Select how the liquidator was appointed.',
    bcolAccountNumber: 'BC OnLine Account Number must be 6 digits',
    bcolAccountNumberEmpty: 'Enter BC OnLine Account Number',
    checkToContinue: 'Check this box to continue',
    classNameInvalidWords: 'Class name cannot contain the term ‘share’, ‘shares’, or ‘value’',
    companyNameRequired: 'A company name is required',
    completingPartyNameRequired: 'Please enter the full legal name of the completing party',
    confirmLegalNameChange: 'Confirm the legal name change to continue',
    corpNumFormat: 'Corporate number may only contain letters, numbers, and hyphens',
    corruptFileNamed: '{filename} is corrupt.',
    courtOrderDocumentRequired: 'Court order document is required.',
    courtOrderNumberRequired: 'Court order number is required.',
    dateFormat: 'Date must be a valid date in YYYY-MM-DD format',
    dateRequired: 'Date is required',
    datNumber: 'DAT Number must be in standard format (eg, C1234567)',
    datNumberEmpty: 'Enter DAT Number',
    designationCannotBeVerified: 'Legal name edits are disabled: business designation could not be verified.',
    duplicateDocId: 'A document record already exists with this document ID',
    enterFirstName: 'Enter a first name',
    enterLastName: 'Enter a last name',
    exactDocIDChars: 'Document ID must be 8 characters',
    fieldRequired: 'This field is required',
    fileMustBeUnencryptedNamed: '{filename} must be unencrypted.',
    fileTooLargeNamed: '{filename} is too large. Files must be {maxsize} or smaller.',
    invalidCharacters: 'Invalid characters',
    invalidDocId: 'The number entered is not recognized in our system',
    invalidDate: 'Invalid date',
    invalidEmailAddress: 'Enter a valid email address',
    invalidFileTypeNamed: '{filename} isn’t a supported file type. Upload a {validtype}.',
    jurisdictionRegionNotBc: 'Jurisdiction Region cannot be British Columbia',
    jurisdictionRegionRequired: 'Jurisdiction Region is required',
    jurisdictionRequired: 'Jurisdiction is required',
    maxDecimalsLessThanOne: 'Amounts less than 1 can be entered with up to {count} decimal places',
    maxDecimalsGreaterThanOne: 'Amounts greater than 1 can be entered with up to {count} decimal places',
    maxDigits: 'Maximum 0 digits | Maximum 1 digit | Maximum {count} digits', // 0/1 most likely will never be used but required for pluralization
    minDigits: 'Minimum 0 digits | Minimum 1 digit | Minimum {count} digits', // 0/1 most likely will never be used but required for pluralization
    maxSharesOfClassCannotBeLessThanAllSeriesCombined: 'The maximum number for the class cannot be less than the maximum number of all series combined.',
    nrNumber: {
      errorState: {
        // Mappings here are based from the NameRequestState enum
        CONSUMED: 'The specified name request has already been consumed.',
        EXPIRED: 'The specified name request has expired.',
        INVALID: 'The specified name request is not valid.',
        INVALID_ACTION_TYPE: 'This Name Request is for {nrActionType}. For this {filingName} you can only use the following Name Request types: {expectedNrActionTypes}',
        INVALID_LEGAL_TYPE: 'This Name Request is for a {nrBusinessType}. You need to use a name request for a {expectedNrBusinessType}.',
        INVALID_LEGAL_TYPE_FOR_ACTION_TYPE: 'You cannot change a {businessType} to a {nrBusinessType}. If you need assistance, contact BC Registry Services.',
        NEED_CONSENT: 'The specified name request is awaiting consent.',
        NOT_APPROVED: 'The specified name request has not been approved.',
        NOT_FOUND: 'We could not find a match for the information you have entered. Please verify the NR Number and try again.',
        undefined: 'An unexpected error has occurred.'
      },
      invalid: 'Name Request Number is invalid',
      required: 'Name Request Number is required'
    },
    dateNotAfterMax: 'Date must be on or before {date}',
    dateNotBeforeMin: 'Date must be on or after {date}',
    dateRangeOutOfOrder: 'The start date must be on or before the end date',
    futureDateRequired: 'Effective date must be in the future',
    onlyNumbers: 'Only enter numbers',
    onlyOneCourtOrderPerFiling: 'Only one court order per filing.',
    onlyWholeNumbers: 'Only enter whole numbers',
    pleaseCompleteRequiredInfo: 'Please complete required information',
    resolutionDate: {
      alreadyAdded: 'This date has already been added. You cannot enter it again.',
      cantBeInFuture: 'Date cannot be a future date.',
      requiredWithSpecialRightsOrRestrictions: 'Required when changing a share structure with a class or series of shares with special rights or restrictions.'
    },
    role: {
      min: 'Choose at least one role'
    },
    routingSlipNumber: 'Routing Slip Number must be 9 digits',
    routingSlipNumberEmpty: 'Enter FAS Routing Slip Number',
    selectAPaymentOption: 'Select a payment option',
    seriesNameInvalidWords: 'Series name cannot contain the term ‘share’, ‘shares’, or ‘value’',
    totalOfAllSeriesCantExceedMaxOfClass: 'The maximum number for all series combined cannot exceed the maximum number for the class',
    uniqueName: 'Name must be unique',
    uploadFailedGeneric: 'Unable to upload {filename}.',
    validEmailAddressRequired: 'Valid email address is required'
  }
}
