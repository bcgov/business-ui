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
  badge: {
    rolesChanged: 'ROLES CHANGED',
    nameChanged: 'NAME CHANGED',
    addressChanged: 'ADDRESS CHANGED',
    added: 'ADDED',
    removed: 'REMOVED'
  },
  enum: {
    officerRole: {
      CEO: 'Chief Executive Officer',
      TREASURER: 'Treasurer',
      CFO: 'Chief Financial Officer',
      SECRETARY: 'Secretary',
      PRESIDENT: 'President',
      ASSISTANT_SECRETARY: 'Assistant Secretary',
      VP: 'Vice President',
      OTHER: 'Other Office(s)',
      CHAIR: 'Chair',
      Officer: 'Officer' // TODO: update when subtype/roles are defined in api
    }
  },
  label: {
    addLiquidator: 'Add Liquidator',
    addOfficer: 'Add Officer',
    addReceiver: 'Add Receiver',
    noDirectors: 'No Directors',
    changeAddress: 'Change Address',
    changeName: 'Change Name',
    changeRoles: 'Change Roles',
    confirm: 'Confirm',
    editLiquidator: 'Edit Liquidator',
    editOfficer: 'Edit Officer',
    editReceiver: 'Edit Receiver',
    haspreferredName: 'This person also has another name they prefer to use',
    liquidationRecordsOfficeAddress: 'Liquidation Records Office Address',
    loading: 'Loading',
    officerChange: 'Officer Change',
    receiverChange: 'Receiver Change',
    liquidatorChange: 'Liquidator Change',
    directorInfo: 'Director Information',
    officerInfo: 'Officer Information',
    receiverInfo: 'Receiver Information',
    liquidatorInfo: 'Liquidator Information',
    roles: 'Roles',
    reviewAndConfirm: 'Review and Confirm',
    changeDate: 'Change Date',
    directorChangeDate: 'Director Change Date',
    directorsAsOf: 'Directors as of {date}'
  },
  text: {
    confirmLiquidatorsCorrect: 'I confirm that the liquidator information listed for this business is correct.',
    confirmOfficesCorrect: 'I confirm that the office address information listed for this business is correct.',
    noLiquidators: 'No liquidators added yet.',
    noOffices: 'No offices added yet.',
    noOfficers: 'No officers added yet.',
    noReceivers: 'No receivers added yet.',
    ifIssuePersistsContactUs: 'If this issue persists, please contact us.',
    finishTaskBeforeSubmit: 'Finish this task before submitting.',
    finishTaskBeforeSave: 'Finish this task before saving.',
    liquidationRecordsOfficeAddressDesc: 'This is where the Liquidation Records Office is located.',
    officerInfoDescription: 'You can only view current officers. Keep current and former officer information in the company’s records.',
    trackFolio: 'This is meant for your own tracking purposes and will appear on your receipt.',
    updateAtleastOneReceiverToSubmit: 'Update at least one Receiver to submit.',
    directorChangeDateDesc: 'Director changes can be made as far back as {date}.'
  },
  validation: {
    name: {
      first: 'Please enter a first name',
      last: 'Please enter a last name',
      full: 'Please enter a full legal name'
    },
    role: {
      min: 'Choose at least one role'
    },
    noSubjectAddedYet: 'No {subject} added yet.'
  },
  page: {
    // Below sections are named based on filing type and filing sub type
    changeOfDirectors: {
      desc: 'Select a date to make changes to your directors as of that date. If you have director changes that occurred on different dates, you will need to perform multiple Director Change filings — one for each unique date.',
      directorsLabel: 'Directors',
      // the corps code - the store swaps in the coop code for CP businesses (see getDirectorsConfig)
      feeCode: 'BCCDR',
      feeLabel: 'Director Change',
      h1: 'Director Change',
      reviewH1: 'Review Director Change',
      title: 'Director Change - People Roles - BC Registries and Online Services'
    },
    changeOfLiquidators: {
      intentToLiquidate: {
        desc: '',
        feeCode: 'LQSIN',
        feeLabel: 'Intent to Liquidate',
        h1: 'Intent to Liquidate',
        title: 'Intent to Liquidate - People Roles - BC Registries and Online Services'
      },
      appointLiquidator: {
        desc: '',
        feeCode: 'NOAPL',
        feeLabel: 'Appoint Liquidators',
        h1: 'Appoint Liquidators',
        title: 'Appoint Liquidators - People Roles - BC Registries and Online Services'
      },
      ceaseLiquidator: {
        desc: '',
        feeCode: 'NOCEL',
        feeLabel: 'Cease Liquidators',
        h1: 'Cease Liquidators',
        title: 'Cease Liquidators - People Roles - BC Registries and Online Services'
      },
      changeAddressLiquidator: {
        desc: '',
        feeCode: 'NOCAL',
        feeLabel: 'Change Addresses of Liquidators',
        h1: 'Change Addresses of Liquidators',
        title: 'Change Addresses of Liquidators - People Roles - BC Registries and Online Services'
      },
      liquidationReport: {
        desc: '',
        feeCode: 'LIQUR',
        feeLabel: 'Liquidation Report',
        h1: 'Liquidation Report',
        h1WithYear: '{year} Liquidation Report',
        title: 'Liquidation Report - People Roles - BC Registries and Online Services'
      }
    },
    changeOfReceivers: {
      amendReceiver: {
        desc: '',
        feeCode: 'AMEND',
        feeLabel: 'Amend Receiver or Receiver Manager Information',
        h1: 'Amend Receiver or Receiver Manager Information',
        title: 'Amend Receivers - People Roles - BC Registries and Online Services'
      },
      appointReceiver: {
        desc: '',
        feeCode: 'NOARM',
        feeLabel: 'Appoint Receivers or Receiver Managers',
        h1: 'Appoint Receivers or Receiver Managers',
        title: 'Appoint Receivers - People Roles - BC Registries and Online Services'
      },
      ceaseReceiver: {
        desc: '',
        feeCode: 'NOCER',
        feeLabel: 'Cease Receivers or Receiver Managers',
        h1: 'Cease Receivers or Receiver Managers',
        title: 'Cease Receivers - People Roles - BC Registries and Online Services'
      },
      changeAddressReceiver: {
        desc: '',
        feeCode: 'NOCRM',
        feeLabel: 'Change Addresses of Receivers or Receiver Managers',
        h1: 'Change Addresses of Receivers or Receiver Managers',
        title: 'Change Receiver Addresses - People Roles - BC Registries and Online Services'
      }
    },
    changeOfOfficers: {
      desc: 'Officer information is not required by BC Registries, but will show on the business summary if it is submitted. To make updates, simply submit another officer change.',
      feeCode: 'NOCOI',
      feeLabel: 'Officer Change',
      h1: 'Officer Change',
      title: 'Officer Change - People Roles - BC Registries and Online Services'
    }
  }
}
