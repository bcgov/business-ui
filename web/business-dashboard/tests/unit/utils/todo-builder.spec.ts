// @vitest-environment node
import { describe, expect, it } from 'vitest'

const IDENTIFIER = 'BC1234567'

// the key, so tests assert on which wording is used
const t: Translate = (key, named) => named?.name ? `${key}:${named.name}` : key

const business = (overrides: Partial<BusinessData> = {}) => ({
  goodStanding: true,
  identifier: IDENTIFIER,
  legalType: CorpTypeCd.BENEFIT_COMPANY,
  warnings: [],
  ...overrides
}) as unknown as BusinessData

const context = (overrides: Partial<TodoContext> = {}): TodoContext => ({
  business: business(),
  can: () => true,
  corpDescription: 'BC Benefit Company',
  filingName: (type, subType) => subType ? `${type}.${subType}` : type,
  isAgmExtensionInReview: false,
  isAuthorized: () => true,
  isAuthorizedForFiling: () => true,
  isBaseCompany: true,
  isCourtOrderMigrated: false,
  isFirm: false,
  isManagedInColin: false,
  payErrors: {},
  t,
  ...overrides
})

const header = (name: FilingType, overrides: Partial<TodoHeader> = {}) =>
  ({ filingId: 77, name, status: FilingStatus.DRAFT, submitter: 'someone', ...overrides }) as TodoHeader

const filingTask = (
  name: FilingType,
  headerOverrides: Partial<TodoHeader> = {},
  data: Record<string, unknown> = {},
  enabled = true
): TaskItem => ({
  enabled,
  order: 1,
  task: { filing: { business: { identifier: IDENTIFIER }, header: header(name, headerOverrides), [name]: data } }
})

const newTask = (name: FilingType, headerOverrides: Partial<TodoHeader> = {}, enabled = true): TaskItem => ({
  enabled,
  order: 1,
  task: {
    todo: {
      business: { identifier: IDENTIFIER },
      header: header(name, { status: FilingStatus.NEW, ...headerOverrides })
    }
  }
})

const build = (task: TaskItem, overrides: Partial<TodoContext> = {}) => buildTodos([task], context(overrides))[0]!
const tempContext = (overrides: Partial<TodoContext> = {}) => ({ business: undefined, ...overrides })
const nameRequest = { expirationDate: '2100-01-01T00:00:00+00:00' } as NameRequest

describe('buildTodos', () => {
  it('orders by task order and leaves out paid filings waiting on the filer', () => {
    const paid = filingTask(FilingType.CHANGE_OF_ADDRESS, {
      filingId: 1,
      paymentStatusCode: PaymentStatus.COMPLETED,
      status: FilingStatus.PENDING
    })
    const second = { ...filingTask(FilingType.CHANGE_OF_DIRECTORS, { filingId: 2 }), order: 2 }
    const first = { ...filingTask(FilingType.ALTERATION, { filingId: 3 }), order: 1 }

    expect(buildTodos([second, paid, first], context()).map(todo => todo.filingId)).toEqual([3, 2])
  })

  it('keeps a paid temp registration filing', () => {
    const task = filingTask(FilingType.INCORPORATION_APPLICATION, {
      paymentStatusCode: PaymentStatus.COMPLETED,
      status: FilingStatus.PENDING
    })
    const todo = build(task, tempContext())

    expect(todo.button).toMatchObject({ action: 'refresh' })
    expect(todo.expansion).toBe('paid')
  })
})

describe('new filing to-dos', () => {
  it.each([
    [FilingType.ANNUAL_REPORT, AuthorizedAction.ANNUAL_REPORT_FILING],
    [FilingType.CONVERSION, AuthorizedAction.FIRM_CONVERSION_FILING],
    [FilingType.REVIEW_IMPORTED_DATA, AuthorizedAction.REVIEW_IMPORTED_DATA_FILING],
    [FilingType.TRANSITION, AuthorizedAction.TRANSITION_FILING]
  ])('%s is left out without %s', (name, permission) => {
    const todos = buildTodos([newTask(name)], context({ isAuthorized: action => action !== permission }))
    expect(todos).toEqual([])
  })

  it('leaves out a to-do of an unknown type', () => {
    expect(buildTodos([newTask(FilingType.CHANGE_OF_ADDRESS)], context())).toEqual([])
  })

  describe('annual report', () => {
    const task = newTask(FilingType.ANNUAL_REPORT, { ARFilingYear: 2025, arDueDate: '2025-04-09' })
    const laterTask = newTask(FilingType.ANNUAL_REPORT, { ARFilingYear: 2026, arDueDate: '2026-04-09' }, false)

    it('a company sees the due date and files without a checkbox', () => {
      const todo = build(task)

      expect(todo.title).toBe('todo.title.annualReport')
      expect(todo.checkbox).toBeUndefined()
      expect(todo.description).toBeUndefined()
      expect(todo.dueDate).toBe('April 9, 2025')
      expect(todo.statusParts).toEqual([])
      expect(todo.button).toEqual({ action: 'file', disabled: false, label: 'todo.button.fileAnnualReport' })
      expect(todo.arFilingYear).toBe(2025)
    })

    it('no due date when the api does not give one', () => {
      expect(build(newTask(FilingType.ANNUAL_REPORT, { ARFilingYear: 2025 })).dueDate).toBeUndefined()
    })

    it('a later report is disabled, with its due date and the report it waits for', () => {
      const earliest = newTask(FilingType.ANNUAL_REPORT, { ARFilingYear: 2024, arDueDate: '2024-04-09' })
      const [, , later] = buildTodos([earliest, task, laterTask], context())

      expect(later!.enabled).toBe(false)
      expect(later!.button?.disabled).toBe(true)
      expect(later!.dueDate).toBe('April 9, 2026')
      expect(later!.description).toBe('todo.annualReport.availableAfter')
    })

    it('names the closest earlier report', () => {
      const translate: Translate = (key, named) => `${key}:${named?.year}`
      const earliest = newTask(FilingType.ANNUAL_REPORT, { ARFilingYear: 2024 })
      const [, , later] = buildTodos([earliest, task, laterTask], context({ t: translate }))

      expect(later!.description).toBe('todo.annualReport.availableAfter:2025')
    })

    it('a disabled report with no earlier one has no explanation', () => {
      expect(build(laterTask).description).toBeUndefined()
    })

    it('a report blocked by an AGM Extension in review says so', () => {
      const tasks = [{ ...task, enabled: false }, laterTask]
      const [blocked, later] = buildTodos(tasks, context({ isAgmExtensionInReview: true }))

      expect(blocked!.description).toBe('todo.annualReport.availableAfterAgmExtension')
      expect(blocked!.button?.disabled).toBe(true)
      expect(later!.description).toBe('todo.annualReport.availableAfter')
    })

    it('other legal types get the subtitle instead', () => {
      const todo = build(task, { isBaseCompany: false })

      expect(todo.dueDate).toBeUndefined()
      expect(todo.statusParts).toEqual(['todo.annualReport.subtitle'])
      expect(buildTodos([task, laterTask], context({ isBaseCompany: false }))[1]!.description).toBeUndefined()
    })

    it.each([
      ['the task is disabled', { ...task, enabled: false }, {}],
      ['the business is managed in COLIN', task, { isManagedInColin: true }],
      ['the business may not file it', task, { can: () => false }]
    ])('disabled when %s', (_case, item, overrides) => {
      const todo = build(item, overrides)

      expect(todo.button?.disabled).toBe(true)
      expect(todo.dueDate).toBe('April 9, 2025')
    })
  })

  it('conversion lists the business warnings in its details', () => {
    const warnings = [{ code: '', message: 'Missing start date', warningType: '' }]
    const todo = build(newTask(FilingType.CONVERSION), { business: business({ warnings }) })

    expect(todo.expansion).toBe('conversion')
    expect(todo.warnings).toEqual(['Missing start date'])
    expect(todo.button).toEqual({ action: 'file', disabled: false, label: 'todo.button.fileConversion' })
  })

  describe('review imported data', () => {
    const warnings = [
      { code: '', data: { partyId: 1 }, message: '', warningType: ApiWarningType.MISSING_REQUIRED_BUSINESS_INFO },
      { code: '', data: { partyId: 2 }, message: '', warningType: ApiWarningType.MISSING_REQUIRED_BUSINESS_INFO },
      {
        code: '',
        data: { officeType: 'registeredOffice' as OfficeType },
        message: '',
        warningType: ApiWarningType.MISSING_REQUIRED_BUSINESS_INFO
      }
    ]

    it('has the alert icon, one line per kind of missing address and an enabled button', () => {
      const todo = build(newTask(FilingType.REVIEW_IMPORTED_DATA), { business: business({ warnings }) })

      expect(todo.title).toBe('todo.title.reviewImportedData')
      expect(todo.titleIcon).toBe(true)
      expect(todo.content).toBe('reviewImportedData')
      expect(todo.expansion).toBeUndefined()
      expect(todo.warnings)
        .toEqual(['todo.reviewImportedData.officeAddress', 'todo.reviewImportedData.directorAddress'])
      expect(todo.button).toEqual({ action: 'file', disabled: false, label: 'todo.button.reviewImportedData' })
    })

    it.each([
      ['the task is disabled', newTask(FilingType.REVIEW_IMPORTED_DATA, {}, false), {}],
      ['the business may not file it', newTask(FilingType.REVIEW_IMPORTED_DATA), { can: () => false }]
    ])('button disabled when %s', (_case, task, overrides) => {
      expect(build(task, overrides).button?.disabled).toBe(true)
    })

    it('a draft keeps the alert icon and the list', () => {
      const todo = build(filingTask(FilingType.REVIEW_IMPORTED_DATA), { business: business({ warnings }) })

      expect(todo.titleIcon).toBe(true)
      expect(todo.content).toBe('reviewImportedData')
      expect(todo.statusParts).toEqual(['todo.status.draft'])
      expect(todo.warnings).toHaveLength(2)
    })
  })

  it('transition is confirmed with a checkbox', () => {
    const todo = build(newTask(FilingType.TRANSITION))

    expect(todo.checkbox).toMatchObject({ disabled: false, textPath: 'todo.transition.text' })
    expect(todo.button).toEqual({ action: 'file', disabled: false, label: 'todo.button.beginApplication' })
  })
})

describe('draft filings', () => {
  const administrative = { dissolutionType: 'administrative' }
  const voluntary = { dissolutionType: 'voluntary' }

  it('resume button with a delete item', () => {
    const todo = build(filingTask(FilingType.CHANGE_OF_REGISTRATION))

    expect(todo.statusParts).toEqual(['todo.status.draft'])
    expect(todo.expansion).toBeUndefined()
    expect(todo.hasError).toBe(false)
    expect(todo.button).toEqual({ action: 'resume', disabled: false, label: 'todo.button.resume' })
    expect(todo.menu).toEqual({ action: 'delete', label: 'todo.button.deleteDraft' })
  })

  it.each([
    [FilingType.ALTERATION, {}, {}, 'todo.button.deleteAlteration'],
    [FilingType.SPECIAL_RESOLUTION, {}, {}, 'todo.button.deleteSpecialResolution'],
    [FilingType.DISSOLUTION, voluntary, {}, 'todo.button.deleteNamed:todo.dissolution.voluntary'],
    [FilingType.DISSOLUTION, voluntary, { isFirm: true }, 'todo.button.deleteNamed:todo.dissolution.firm']
  ])('%s delete item', (name, data, overrides, label) => {
    expect(build(filingTask(name, {}, data), overrides).menu?.label).toBe(label)
  })

  it.each([
    ['an administrative dissolution', filingTask(FilingType.DISSOLUTION, {}, administrative), {}],
    ['a special resolution when not in good standing', filingTask(FilingType.SPECIAL_RESOLUTION), {
      business: business({ goodStanding: false })
    }],
    ['a court order that is not migrated', filingTask(FilingType.COURT_ORDER), {}]
  ])('delete only: %s', (_case, task, overrides) => {
    const todo = build(task, overrides)

    expect(todo.button).toEqual({ action: 'delete', label: 'todo.button.deleteDraft' })
    expect(todo.menu).toBeUndefined()
  })

  it('a migrated court order is resumed', () => {
    const todo = build(filingTask(FilingType.COURT_ORDER), { isCourtOrderMigrated: true })

    expect(todo.button).toMatchObject({ action: 'resume' })
    expect(todo.menu).toMatchObject({ action: 'delete' })
  })

  it.each([
    FilingType.AMALGAMATION_OUT, FilingType.CONVERSION, FilingType.CORRECTION, FilingType.COURT_ORDER,
    FilingType.RESTORATION
  ])('%s has no button for a user who may not file it', (name) => {
    const todo = build(filingTask(name), { isAuthorizedForFiling: () => false, isCourtOrderMigrated: true })

    expect(todo.button).toBeUndefined()
    expect(todo.menu).toBeUndefined()
  })

  it('a pay error shows as payment incomplete, in the error style', () => {
    const payError = { detail: '<p>detail</p>', title: 'Account on hold', type: 'BCOL_ERROR' }
    const todo = build(
      filingTask(FilingType.CHANGE_OF_ADDRESS, { paymentStatusCode: 'BCOL_ERROR' as PaymentStatus }),
      { payErrors: { BCOL_ERROR: payError } }
    )

    expect(todo.statusParts).toEqual(['todo.status.paymentIncomplete'])
    expect(todo.expansion).toBe('paymentIncomplete')
    expect(todo.payError).toEqual(payError)
    expect(todo.hasError).toBe(true)
  })

  it('a correction shows its comment in the details', () => {
    const todo = build(filingTask(
      FilingType.CORRECTION,
      { correctedFilingType: FilingType.CHANGE_OF_ADDRESS, priority: true },
      { comment: 'fix the address' }
    ))

    expect(todo.expansion).toBe('correction')
    expect(todo.comment).toBe('fix the address')
    expect(todo.correctedFilingType).toBe(FilingType.CHANGE_OF_ADDRESS)
    expect(todo.title).toBe('todo.title.priority')
  })

  it('a disabled task disables the button', () => {
    expect(build(filingTask(FilingType.ALTERATION, {}, {}, false)).button?.disabled).toBe(true)
  })
})

describe('temp registration drafts', () => {
  it.each([
    [FilingType.AMALGAMATION_APPLICATION, undefined, 'todo.button.amalgamationApplication'],
    [FilingType.CONTINUATION_IN, undefined, 'todo.button.continuationIn'],
    [FilingType.INCORPORATION_APPLICATION, undefined, 'todo.button.incorporationApplication'],
    [FilingType.INCORPORATION_APPLICATION, nameRequest, 'todo.button.incorporationApplicationWithNr'],
    [FilingType.REGISTRATION, nameRequest, 'todo.button.registration']
  ])('an untouched %s starts with its own button', (name, linkedNr, label) => {
    const todo = build(filingTask(name), tempContext({ nameRequest: linkedNr }))

    expect(todo.button).toEqual({ action: 'resume', disabled: false, label })
    expect(todo.menu).toEqual({ action: 'delete', label: `todo.button.deleteNamed:${name}` })
    expect(todo.title).toBe(name)
  })

  it('a started one is resumed', () => {
    const todo = build(filingTask(FilingType.REGISTRATION, {}, { offices: {} }), tempContext())

    expect(todo.button?.label).toBe('todo.button.resume')
  })

  it('shows the name request state and details', () => {
    const todo = build(filingTask(FilingType.REGISTRATION), tempContext({ nameRequest }))

    expect(todo.statusParts).toEqual(['text.nrApproved'])
    expect(todo.expansion).toBe('nameRequest')
    expect(todo.nameRequest).toBe(nameRequest)
  })
})

describe('submitted filings', () => {
  it.each([
    [{}, ['todo.status.pending', 'todo.status.paymentIncomplete'], 'paymentPending', 'todo.button.resumePayment'],
    [
      { paymentMethod: ONLINE_BANKING as unknown as ConnectPayMethod },
      ['todo.status.pending', 'todo.status.pendingOnlineBanking'],
      'onlineBanking',
      'todo.button.changePaymentType'
    ]
  ])('pending payment %#', (overrides, statusParts, expansion, label) => {
    const todo = build(filingTask(FilingType.CHANGE_OF_ADDRESS, { status: FilingStatus.PENDING, ...overrides }))

    expect(todo.statusIcon).toBe(true)
    expect(todo.statusParts).toEqual(statusParts)
    expect(todo.expansion).toBe(expansion)
    expect(todo.button).toEqual({ action: 'resumePayment', disabled: false, label })
    expect(todo.menu).toEqual({ action: 'cancelPayment', label: 'todo.button.cancelPayment' })
  })

  it('a pending alteration is only pending', () => {
    const todo = build(filingTask(FilingType.ALTERATION, { status: FilingStatus.PENDING }))

    expect(todo.statusIcon).toBeUndefined()
    expect(todo.statusParts).toEqual(['todo.status.pending'])
  })

  it('a pending correction has no details', () => {
    expect(build(filingTask(FilingType.CORRECTION, { status: FilingStatus.PENDING })).expansion).toBeUndefined()
  })

  it('a failed payment is retried', () => {
    const todo = build(filingTask(FilingType.CHANGE_OF_ADDRESS, { status: FilingStatus.ERROR }))

    expect(todo.statusParts).toEqual(['todo.status.pending', 'todo.status.paymentIncomplete'])
    expect(todo.expansion).toBe('paymentUnsuccessful')
    expect(todo.hasError).toBe(true)
    expect(todo.button).toEqual({ action: 'resumePayment', disabled: false, label: 'todo.button.retryPayment' })
    expect(todo.menu).toBeUndefined()
  })

  it('a paid filing has the paid details and no button', () => {
    const todo = build(filingTask(FilingType.CHANGE_OF_ADDRESS, { status: FilingStatus.PAID }))

    expect(todo.statusParts).toEqual(['todo.status.pending', 'todo.status.paid'])
    expect(todo.expansion).toBe('paid')
    expect(todo.hasError).toBe(true)
    expect(todo.button).toBeUndefined()
  })

  it('a change request shows who submitted it, the name request and the review comment', () => {
    const task = filingTask(FilingType.CONTINUATION_IN, {
      date: '2025-01-02T12:00:00+00:00',
      latestReviewComment: 'add the certificate',
      status: FilingStatus.CHANGE_REQUESTED
    })
    const todo = build(task, tempContext({ nameRequest }))

    expect(todo.statusParts).toEqual(['todo.status.changeRequested'])
    expect(todo.statusWarning).toBe(true)
    expect(todo.submission).toMatchObject({ submitter: 'someone' })
    expect(todo.submission?.date).toBeInstanceOf(Date)
    expect(todo.nameRequestLine).toBe('text.nrApproved')
    expect(todo.expansion).toBe('changeRequested')
    expect(todo.latestReviewComment).toBe('add the certificate')
    expect(todo.button).toEqual({ action: 'resume', disabled: false, label: 'todo.button.makeChanges' })
  })

  it('an approved continuation authorization is resumed', () => {
    const todo = build(
      filingTask(FilingType.CONTINUATION_IN, { status: FilingStatus.APPROVED }),
      tempContext({ nameRequest })
    )

    expect(todo.statusParts).toEqual(['todo.status.continuationApproved'])
    expect(todo.expansion).toBe('nameRequest')
    expect(todo.button).toEqual({ action: 'resume', disabled: false, label: 'todo.button.resume' })
  })

  it.each([
    ['submitted', { status: FilingStatus.PENDING }],
    ['a draft with a payment started', { paymentToken: '123' }]
  ])('a notice of withdrawal that is %s has no button', (_case, overrides) => {
    expect(build(filingTask(FilingType.NOTICE_OF_WITHDRAWAL, overrides)).button).toBeUndefined()
  })
})

describe('getPayErrorCodes', () => {
  it('lists each code that is not a normal payment status once', () => {
    const tasks = [
      filingTask(FilingType.CHANGE_OF_ADDRESS, { paymentStatusCode: 'BCOL_ERROR' as PaymentStatus }),
      filingTask(FilingType.CHANGE_OF_DIRECTORS, { paymentStatusCode: 'BCOL_ERROR' as PaymentStatus }),
      filingTask(FilingType.ALTERATION, { paymentStatusCode: PaymentStatus.COMPLETED }),
      filingTask(FilingType.ANNUAL_REPORT, { paymentStatusCode: 'ACCOUNT_REVOKED' as PaymentStatus }),
      filingTask(FilingType.CORRECTION),
      newTask(FilingType.ANNUAL_REPORT)
    ]

    expect(getPayErrorCodes(tasks)).toEqual(['ACCOUNT_REVOKED', 'BCOL_ERROR'])
  })
})

describe('isPayError', () => {
  it.each([
    ['a description', { detail: '<p>Closed</p>', title: 'Closed', type: 'BCOL_ERROR' }, true],
    ['a title only', { title: 'Closed' }, true],
    ['the pay api answer for a code it does not know', {}, false],
    ['no answer', undefined, false]
  ])('%s', (_case, error, expected) => {
    expect(isPayError(error)).toBe(expected)
  })
})

describe('hasReviewImportedDataTodo', () => {
  const review = FilingType.REVIEW_IMPORTED_DATA

  it.each([
    ['a new review the user may file', [newTask(review)], true, true],
    ['a new review the user may not file', [newTask(review)], false, false],
    ['a started review', [filingTask(review)], false, true],
    ['a paid review waiting on the filer', [
      filingTask(review, { paymentStatusCode: PaymentStatus.COMPLETED, status: FilingStatus.PENDING })
    ], true, false],
    ['other tasks only', [newTask(FilingType.ANNUAL_REPORT), filingTask(FilingType.CHANGE_OF_ADDRESS)], true, false],
    ['no tasks', [], true, false]
  ])('%s', (_case, tasks, isAuthorized, expected) => {
    expect(hasReviewImportedDataTodo(tasks, () => isAuthorized)).toBe(expected)
  })
})

describe('getUnfiledWithdrawal', () => {
  const withStatus = (status: FilingStatus) =>
    ({ noticeOfWithdrawal: filingTask(FilingType.NOTICE_OF_WITHDRAWAL, { status }).task })

  it.each([FilingStatus.DRAFT, FilingStatus.PENDING])('%s: the withdrawal is the to-do', (status) => {
    expect(getUnfiledWithdrawal(withStatus(status))?.header.name).toBe(FilingType.NOTICE_OF_WITHDRAWAL)
  })

  it.each([FilingStatus.PAID, FilingStatus.COMPLETED])('%s: left to the history', (status) => {
    expect(getUnfiledWithdrawal(withStatus(status))).toBeUndefined()
  })

  it('no withdrawal', () => {
    expect(getUnfiledWithdrawal({})).toBeUndefined()
    expect(getUnfiledWithdrawal()).toBeUndefined()
  })
})

describe('buildAffiliationTodo', () => {
  it('names the requesting account', () => {
    const todo = buildAffiliationTodo({
      additionalMessage: 'please',
      fromOrg: { id: 5, name: 'Other Account' },
      id: 12,
      status: 'PENDING',
      type: 'REQUEST'
    }, t)

    expect(todo).toMatchObject({
      affiliation: { additionalMessage: 'please', fromOrgName: 'Other Account', id: 12 },
      expansion: 'affiliation',
      key: 'affiliation-12',
      statusParts: ['todo.affiliation.from:Other Account'],
      title: 'todo.title.affiliation'
    })
  })
})

describe('liquidation report to-dos', () => {
  const lrTask = (year: number, order = 1, enabled = true): TaskItem => ({
    ...newTask(FilingType.CHANGE_OF_LIQUIDATORS, {
      liquidationReportYear: year,
      lrDueDate: `${year}-05-03`,
      subType: FilingSubType.LIQUIDATION_REPORT
    }, enabled),
    order
  })
  const withYear: Translate = (key, named) => named?.year ? `${key}:${named.year}` : key

  it('every outstanding year can be filed, in any order, with its own title and due date', () => {
    const todos = buildTodos([lrTask(2024), lrTask(2025, 2)], context({ t: withYear }))

    expect(todos.map(todo => todo.title)).toEqual([
      'todo.title.liquidationReport:2024',
      'todo.title.liquidationReport:2025'
    ])
    expect(todos[1]).toMatchObject({
      button: { action: 'file', disabled: false, label: 'todo.button.fileLiquidationReport' },
      displayName: `${FilingType.CHANGE_OF_LIQUIDATORS}.${FilingSubType.LIQUIDATION_REPORT}`,
      dueDate: 'May 3, 2025',
      enabled: true,
      liquidationReportYear: 2025,
      subType: FilingSubType.LIQUIDATION_REPORT
    })
    expect(todos[1]!.description).toBeUndefined()
    expect(todos[1]!.checkbox).toBeUndefined()
  })

  it('is left out without staff filing permission', () => {
    const todos = buildTodos([lrTask(2025)], context({
      isAuthorized: action => action !== AuthorizedAction.STAFF_FILINGS
    }))
    expect(todos).toEqual([])
  })

  it.each([
    ['the task is disabled', lrTask(2025, 1, false), {}],
    ['the business is managed in COLIN', lrTask(2025), { isManagedInColin: true }],
    ['the business may not file it', lrTask(2025), { can: () => false }]
  ])('disabled when %s', (_case, item, overrides) => {
    const todo = build(item, overrides)

    expect(todo.button?.disabled).toBe(true)
    expect(todo.dueDate).toBe('May 3, 2025')
  })
})
