/* eslint-disable max-len */
export default {
  connect: {
    label: {
      sbcAccountCreation: 'Create a BC Registries Account'
    },
    page: {
      login: {
        h1: 'Log in to BC Registries',
        description: 'In order to use this service, you’ll need one of the following logins. This login will be'
          + ' linked to your BC Registries account for identity verification purposes.'
      }
    }
  },
  label: {
    agmLocation: 'AGM Location',
    agmYear: 'AGM Year',
    certify: 'Certify',
    reason: 'Reason',
    addCustodian: 'Add Custodian',
    addDirector: 'Add Director',
    addLiquidator: 'Add Liquidator',
    addOffice: 'Add Office',
    addReceiver: 'Add Receiver',
    addToLedger: 'Add to ledger',
    addToLedgerOpt: 'Add to ledger (Optional)',
    chooseAnEndDate: 'Choose an end date',
    confirm: 'Confirm',
    correctionComment: 'Correction Detail Comment',
    courtOrderDocument: 'Court Order Document',
    delayDate: 'Delay the Time of Dissolution or Cancellation',
    delayFor: 'Delay For',
    editDirector: 'Edit Director',
    generalMeetingYear: 'General Meeting Year',
    annualGeneralMeetingYear: 'Annual General Meeting Year',
    important: 'Important',
    missingInformation: 'Missing information',
    noCustodians: 'There are currently no custodians.',
    noDirectors: 'No Directors',
    companyInformation: 'Company Information',
    noLiquidators: 'There are currently no liquidators.',
    noOffices: 'No Offices',
    originalFilingDate: 'Original Filing Date',
    noReceivers: 'There are currently no receivers.',
    officeAddresses: 'Office Addresses',
    reviewAndConfirm: 'Review and Confirm',
    selectADate: 'Select a date',
    sixMonths: '6 Months'
  },
  page: {
    agmExtension: {
      desc: 'Request an extension for your Annual General Meeting (AGM).',
      breadcrumb: 'AGM Extension Request',
      feeCode: 'AGMDT',
      feeLabel: 'Request AGM Extension',
      h1: 'Annual General Meeting (AGM) Extension Request',
      helpLabel: 'Help with Annual General Meeting Extension',
      helpTitle: 'Help with Annual General Meeting Extension Request',
      helpExceptions: [
        'A company must have an annual general meeting (AGM) every calendar year, not more than 15 months after the previous year’s meeting. A company’s first AGM must happen within 18 months of recognition. The date of an AGM becomes the company’s annual reference date.',
        'Shareholders entitled to vote may decide by unanimous resolution to postpone the AGM to a later date than the annual reference date. They can also decide by unanimous resolution to waive the AGM for that year. A unanimous resolution to postpone or waive the AGM must pass on or before the annual reference date. Shareholders must select a new annual reference date.',
        'If a company does not pass a unanimous resolution before the required date, they must apply for an AGM extension.'
      ],
      title: 'AGM Extension - BC Registries and Online Services',
      businessDetail: 'Business Detail',
      extensionDetail: 'Extension Detail',
      isFirstAgm: 'Is this the first AGM?',
      no: 'No - Specify AGM year below',
      prevAgmDate: 'Most recent annual reference date or AGM date',
      isPrevExtension: 'Has an extension been requested for this AGM year already?',
      currentExpiryDate: 'Current extension expiry date',
      prevExpiryDate: 'Date of extension expiry',
      businessGoodStanding: 'Business in Good Standing',
      submit: 'Submit',
      submitForReview: 'Submit for Review',
      reviewH1: 'Review Annual General Meeting (AGM) Extension Request',
      reviewDescription: 'Review the AGM extension request before filing.',
      staffReview: {
        heading: 'Extension Request Review',
        decision: 'Decision',
        approve: 'Approve',
        decline: 'Decline',
        declineReason: 'Enter decline reason',
        extensionDate: 'Select an AGM extension date',
        extensionDateLabel: 'AGM extension date',
        approveOnly: 'Select Approve to change the decision.',
        eligible: {
          first: {
            title: 'Eligible for first extension:',
            text: 'The business is eligible for an AGM extension until {date}.'
          },
          additional: {
            title: 'Eligible for an additional six-month extension:',
            text: 'The business is eligible for an additional AGM extension until {date}.'
          },
          additionalPartial: {
            title: 'Eligible for an additional extension of less than six months:',
            text: 'The business is eligible for an additional AGM extension until {date}, based on the remaining extension entitlement.'
          }
        },
        notEligible: {
          title: 'Extension cannot be granted:',
          titleSeveral: 'The extension cannot be granted for the following reasons:',
          reason: {
            NOT_IN_GOOD_STANDING: 'The business is not in good standing.',
            REQUEST_PERIOD_EXPIRED: 'The request period for this AGM has expired.',
            MAXIMUM_EXTENSION_REACHED: 'The business has reached the maximum extension period allowed for this AGM.'
          },
          declineText: {
            NOT_IN_GOOD_STANDING: 'The extension cannot be granted because the business is not in good standing.',
            REQUEST_PERIOD_EXPIRED: 'The extension cannot be granted because the request period for this AGM has expired.',
            MAXIMUM_EXTENSION_REACHED: 'The extension cannot be granted because the business has reached the maximum extension period allowed for this AGM.'
          }
        },
        previousCorrespondence: 'Previous Correspondence',
        requestApproved: 'Request Approved',
        requestDeclined: 'Request Declined',
        requestSubmitted: 'Request Submitted'
      }
    },
    agmLocationChange: {
      certifyDescription: 'Enter the legal name of the person authorized to complete and submit this filing.',
      feeCode: 'AGMLC',
      feeLabel: 'AGM Location Change',
      h1: 'Annual General Meeting (AGM) Location Change',
      helpLabel: 'Help with Annual General Meeting Location Change',
      helpText: 'Generally, company meetings must be in British Columbia (BC). However, there are exceptions to this rule. A company must request a location change if the meeting will be fully or partially in-person and none of the exceptions listed below apply. Partially in-person meetings combine both in-person and online participation. The location change request only applies to the in-person participants.',
      helpExceptionsTitle: 'Exceptions to the requirement for a location change request include the following:',
      helpExceptions: [
        'The meeting will be fully online;',
        'The company\'s articles permit a location outside BC;',
        'Nothing in the articles restrict a location change approved by resolution or by ordinary resolution, as the case may be.'
      ],
      locationChangeDetail: 'Location Change Detail',
      reviewH1: 'Review Annual General Meeting (AGM) Location Change',
      title: 'AGM Location Change - BC Registries and Online Services'
    },
    annualReport: {
      arDate: 'Annual Report Date',
      breadcrumb: '{year} Annual Report',
      desc: 'Review the information below. If any updates are needed, complete this Annual Report first, then file a {boldStart}Notice of Change of Directors{boldEnd} or {boldStart}Notice of Change of Address{boldEnd}.',
      feeCode: 'BCANN',
      feeLabel: 'Annual Report',
      h1: 'File {year} Annual Report',
      title: 'Annual Report - BC Registries and Online Services'
    },
    changeOfAddress: {
      desc: 'Update the registered and records office addresses of this business.',
      feeCode: 'BCADD',
      feeLabel: 'Address Change',
      h1: 'Address Change',
      title: 'Address Change - BC Registries and Online Services'
    },
    consentAmalgamationOut: {
      desc: 'Request the Registrar’s consent to amalgamate this business out of British Columbia into a corporation in another jurisdiction. The consent is valid for six months.',
      feeCode: 'IAMGO',
      feeLabel: '6-Month Consent to Amalgamate Out',
      h1: 'Six-Month Consent to Amalgamate Out',
      jurisdictionDesc: 'Enter the Jurisdiction you will be Amalgamating Out to.',
      title: 'Six-Month Consent to Amalgamate Out - BC Registries and Online Services'
    },
    consentContinuationOut: {
      desc: 'Request the Registrar’s consent to continue this business out of British Columbia to another jurisdiction. The consent is valid for six months.',
      feeCode: 'CONTO',
      feeLabel: '6-Month Consent to Continue Out',
      h1: 'Six-Month Consent to Continue Out',
      jurisdictionDesc: 'Enter the Jurisdiction you will be Continuing Out to.',
      title: 'Six-Month Consent to Continue Out - BC Registries and Online Services'
    },
    continuationOut: {
      consentExpiredWarning: 'The Six-Month Consent to Continue Out for this business has expired. Manager approval is required to file this Continuation Out.',
      desc: 'Continue this business out of British Columbia to the jurisdiction it has received consent to continue out to. The business will become historical in B.C. once this filing is processed.',
      feeCode: 'COUTI',
      feeLabel: 'Continuation Out',
      h1: 'Continuation Out',
      title: 'Continuation Out - BC Registries and Online Services'
    },
    correction: {
      desc: 'This filing will correct the information in the original {boldStart}{filing-type}{boldEnd} filing from {boldStart}{filing-date}{boldEnd}. Changes made in this correction will be applied to the business record.',
      feeCode: 'CRCTN',
      feeLabel: 'Correction',
      h1: 'Correction',
      title: 'Correction - BC Registries and Online Services'
    },
    courtOrder: {
      descReview: 'Review the information in your application. If you need to change or complete anything, return to the previous page to make the necessary change.',
      feeCode: 'COURT',
      feeLabel: 'Court Order',
      h1: 'Court Order',
      title: 'Court Order - BC Registries and Online Services'
    },
    dissolution: {
      delay: {
        desc: 'The dissolution or cancellation of this business will be delayed until {boldStart}{date}{boldEnd}.',
        feeCode: 'DISDE',
        feeLabel: 'Delay of Dissolution',
        h1: 'Delay of Dissolution or Cancellation',
        title: 'Delay of Dissolution - Dissolution - BC Registries and Online Services'
      }
    },
    reviewImportedData: {
      desc: 'Some of the following information is either incorrect or incomplete at the time of migration. Please review and make the following changes to these sections:',
      descReview: 'Review the changes below. Only sections that have been modified will appear.',
      h1Review: 'Review and Confirm Migrated Information',
      feeCode: 'NOFEE',
      feeLabel: 'Review Migrated Information',
      h1: 'Review Migrated Information',
      title: 'Review Migrated Information - BC Registries and Online Services'
    },
    transition: {
      desc: 'Transition your business so that it operates under the new {italicStart}Business Corporations Act.{italicEnd}',
      feeCode: 'TRANP',
      feeLabel: 'Post Restoration Transition Application',
      h1: 'Post Restoration Transition Application',
      title: 'Post Restoration Transition Application - BC Registries and Online Services'
    }
  },
  text: {
    addressUpdateEffectiveTomorrow: 'Any address update will be effective tomorrow.',
    addToLedgerDescription: 'If you require this delay of dissolution to be ledgered, select the box below.',
    alertMaxTwoDelays: '{important} Businesses are only allowed to request up to two 6 month delays. If a business requires more time and has valid reasons for a longer delay, they may place a request by emailing {email}.',
    certifyCorrectionDescription: 'Confirm the legal name of the person authorized to complete and submit this correction.',
    certifyDelayDescription: 'Confirm the legal name of the person authorized to complete and submit this filing.',
    certifyTransitionDescription: 'Confirm the legal name of the person authorized to complete and submit this application.',
    confirmDirectorsCorrect: 'I confirm that the director information listed for this business is correct.',
    confirmOfficesCorrect: 'I confirm that the office address information listed for this business is correct.',
    consentNoCorrectionsAfterSubmission: '{boldStart}Important:{boldEnd} Make sure the information you are providing is correct. Corrections cannot be made after submission. You will need to resubmit if there are any errors.',
    correctionCommentDescription: 'Enter a detail comment that describes the reason for this correction.',
    correctionReviewDescription: 'Review the changes below. Only sections that have been modified will appear.',
    currentDirectorsMustBeCorrect: 'Current directors must be correct before filing your application.',
    delayDateDescription: 'Select how long the dissolution or cancellation will be delayed for.',
    liquidatorsMustBeCorrect: 'Liquidator information must be correct before filing your application.',
    nameTranslationsDescription: 'Name translations must use the Latin Alphabet (English, French, etc.). Names that use other writing systems must spell the name phonetically in English or French.',
    agmLocationHint: 'Enter the location of the AGM outside B.C.',
    reasonHint: 'Enter the reason for the location change.',
    officeAddressesMustBeCorrect: 'Office addresses must be correct before filing your application.',
    officeDirectorsSharesMustBeCorrectBeforeFiling: 'Office addresses, current directors and share structure must be correct before filing your application.',
    reviewImportedDataImportant: 'Review and fill in the specified incorrect or incomplete information',
    receiversMustBeCorrect: 'Receiver information must be correct before filing your application.',
    reviewCorrectionChanges: 'Review the correction changes below before submitting.',
    shareStructureMustContainAtleastOneClass: 'Your share structure must contain at least one share class.',
    yesCreateLedgerItemForDissolution: 'Yes create a ledger item for this delay of dissolution'
  },
  validation: {
    agmExtension: {
      firstAgmRequired: 'Select whether this is the first AGM.',
      yearRequired: 'Enter a valid four-digit AGM year.',
      yearRange: 'AGM year must be between {minYear} and {maxYear}.',
      previousAgmDate: 'Enter a valid date between the incorporation date and today.',
      previousExtensionRequired: 'Select whether an extension has already been requested.',
      previousExpiryDate: 'Enter an expiry date within the allowed extension period.',
      extensionDateAfterDeadline: 'The AGM extension date must be after the current AGM deadline.'
    },
    agmLocationChange: {
      yearRequired: 'AGM year field is required.',
      yearInvalid: 'Please enter a valid 4-digit year.',
      yearMin: 'Must be on or after {year}.',
      yearMax: 'Must be on or before {year}.',
      yearBeforeFounding: 'AGM year cannot be before the year the business was founded.',
      reasonRequired: 'Reason field is required.',
      reasonMax: 'Must be 2000 characters or less.',
      countryRequired: 'Country field is required.',
      cityRequired: 'City field is required.',
      cityMax: 'City must be 40 characters or less.',
      provinceRequired: 'Province field is required.',
      stateRequired: 'State field is required.',
      regionMax: 'Region must be 2 characters or less.',
      locationOutsideBc: 'AGM location must be outside B.C.'
    },
    appointmentDateBeforeFounding: 'Appointment date cannot be before the business founding date.',
    appointmentDateInFuture: 'Appointment date cannot be in the future.',
    cessationDateInFuture: 'Cessation date cannot be in the future.',
    date: {
      invalid: 'Please enter a valid date.',
      invalidFormat: 'Date must be in YYYY-MM-DD format.',
      tooSmall: 'The delay date must be a valid date after today.'
    },
    waitForDocumentUploads: '< Wait for document uploads to finish'
  }
}
