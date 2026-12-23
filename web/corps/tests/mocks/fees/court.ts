export const COURT = {
  filingFees: 20.0,
  filingType: 'Court Order',
  filingTypeCode: 'COURT',
  futureEffectiveFees: 0.0,
  priorityFees: 100.0,
  processingFees: 0,
  serviceFees: 0.0,
  tax: {
    gst: 0.0,
    pst: 0.0
  },
  // includes the priority fee - pay-api is asked for the fee with priority and future effective
  total: 120.0
}

export const COURT_NO_FEE = {
  filingFees: 0.0,
  filingType: 'Court Order',
  filingTypeCode: 'COURT',
  futureEffectiveFees: 0.0,
  priorityFees: 0.0,
  processingFees: 0,
  serviceFees: 0.0,
  tax: {
    gst: 0.0,
    pst: 0.0
  },
  total: 0.0
}
