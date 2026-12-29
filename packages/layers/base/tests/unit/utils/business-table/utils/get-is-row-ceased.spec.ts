// @vitest-environment node
/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect } from 'vitest'

function getRow(cessationDates: (string | null)[], actions: ActionType[] = []) {
  return {
    original: {
      new: {
        roles: cessationDates.map(cessationDate => ({ roleType: RoleTypeUi.DIRECTOR, cessationDate })),
        actions
      }
    }
  } as any
}

describe('getIsRowCeased', () => {
  it('is true when every role has a cessation date', () => {
    expect(getIsRowCeased(getRow(['2022-12-08']))).toBe(true)
  })

  it('is false when a role is still active', () => {
    expect(getIsRowCeased(getRow(['2022-12-08', null]))).toBe(false)
  })

  it('is false for removed rows, rows without roles, or no row', () => {
    expect(getIsRowCeased(getRow(['2022-12-08'], [ActionType.REMOVED]))).toBe(false)
    expect(getIsRowCeased({ original: { new: { actions: [] } } } as any)).toBe(false)
    expect(getIsRowCeased(undefined)).toBe(false)
  })

  it('is false when a role cessation date is after the as-of date', () => {
    expect(getIsRowCeased(getRow(['2026-12-23']), '2026-12-22')).toBe(false)
  })

  it('is true when every role cessation date is on or before the as-of date', () => {
    expect(getIsRowCeased(getRow(['2026-12-21', '2026-12-22']), '2026-12-22')).toBe(true)
  })

  it('is true when a role cessation date is equal to the as-of date', () => {
    expect(getIsRowCeased(getRow(['2026-12-22']), '2026-12-22')).toBe(true)
  })

  it('is false when at least one role cessation date is after the as-of date', () => {
    expect(getIsRowCeased(getRow(['2026-12-21', '2026-12-23']), '2026-12-22')).toBe(false)
  })

  it('is false for removed rows when an as-of date is supplied', () => {
    expect(getIsRowCeased(
      getRow(['2026-12-21'], [ActionType.REMOVED]),
      '2026-12-22'
    )).toBe(false)
  })
})
