// @vitest-environment node
import { describe, expect, it } from 'vitest'

const task = (header: Partial<FilingHeaderResponse>, data: Record<string, unknown> = {}): TaskItem => ({
  enabled: true,
  order: 1,
  task: {
    filing: {
      business: { identifier: 'BC1234567' },
      header: {
        date: '2026-01-15T18:00:00+00:00',
        effectiveDate: '2026-01-15T18:00:01+00:00',
        filingId: 123,
        name: FilingType.CHANGE_OF_DIRECTORS,
        paymentStatusCode: PaymentStatus.COMPLETED,
        status: FilingStatus.PENDING,
        submitter: 'Tester Testing',
        ...header
      } as FilingHeaderResponse,
      ...data
    }
  }
})

describe('task as filing', () => {
  it.each([
    ['paid maintenance filing', {}, true],
    ['payment not completed', { paymentStatusCode: 'CREATED' as PaymentStatus }, false],
    ['draft', { status: FilingStatus.DRAFT }, false],
    ['incorporation application', { name: FilingType.INCORPORATION_APPLICATION }, false],
    ['registration', { name: FilingType.REGISTRATION }, false],
    ['amalgamation application', { name: FilingType.AMALGAMATION_APPLICATION }, false],
    ['continuation in', { name: FilingType.CONTINUATION_IN }, false]
  ])('isPendingPaidTask: %s', (_case, header, expected) => {
    expect(isPendingPaidTask(task(header))).toBe(expected)
  })

  it('isPendingPaidTask: false for a to-do that is not a filing', () => {
    const todo = { enabled: true, order: 1, task: { todo: task({}).task } } as unknown as TaskItem

    expect(isPendingPaidTask(todo)).toBe(false)
  })

  it.each([
    [FilingType.DISSOLUTION, { dissolution: { dissolutionType: 'voluntary' } }, 'voluntary'],
    [FilingType.RESTORATION, { restoration: { type: 'limitedRestoration' } }, 'limitedRestoration'],
    [FilingType.CHANGE_OF_LIQUIDATORS, { changeOfLiquidators: { type: 'appointLiquidator' } }, 'appointLiquidator'],
    [FilingType.CHANGE_OF_DIRECTORS, { changeOfDirectors: { type: 'ignored' } }, undefined],
    [FilingType.DISSOLUTION, {}, undefined]
  ])('getTaskFilingSubType: %s', (name, data, expected) => {
    const filing = (task({ name }, data).task as FilingTask).filing

    expect(getTaskFilingSubType(filing)).toBe(expected)
  })

  it('taskAsLedgerItem: a ledger item without documents or comments', () => {
    const filing = (task({ paymentDate: '2026-01-15T18:05:00+00:00' }).task as FilingTask).filing

    expect(taskAsLedgerItem(filing, 'Director Change')).toMatchObject({
      businessIdentifier: 'BC1234567',
      commentsCount: 0,
      displayLedger: true,
      displayName: 'Director Change',
      documentsLink: '',
      effectiveDate: 'Thu, 15 Jan 2026 18:00:01 GMT',
      filingId: 123,
      name: FilingType.CHANGE_OF_DIRECTORS,
      paymentDate: 'Thu, 15 Jan 2026 18:05:00 GMT',
      status: FilingStatus.PENDING,
      submittedDate: 'Thu, 15 Jan 2026 18:05:00 GMT',
      submitter: 'Tester Testing'
    })
  })

  it('taskAsLedgerItem: submitted date falls back to the filing date', () => {
    const filing = (task({}).task as FilingTask).filing

    expect(taskAsLedgerItem(filing, 'Director Change').submittedDate).toBe('Thu, 15 Jan 2026 18:00:00 GMT')
  })
})
