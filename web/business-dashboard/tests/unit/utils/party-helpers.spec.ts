// @vitest-environment node
import { describe, expect, it } from 'vitest'

const party = (officer: Partial<ApiPerson>, roles: Role[] = []) => ({ officer, roles }) as OrgPerson

describe('party helpers', () => {
  it.each([
    ['current role', [{ roleType: RoleType.DIRECTOR, cessationDate: null }], true],
    ['ceased role', [{ roleType: RoleType.DIRECTOR, cessationDate: '2025-01-15' }], false],
    ['another role', [{ roleType: RoleType.RECEIVER }], false],
    [
      'ceased and re-appointed',
      [{ roleType: RoleType.DIRECTOR, cessationDate: '2025-01-15' }, { roleType: RoleType.DIRECTOR }],
      true
    ]
  ])('hasActiveRole: %s', (_case, roles, expected) => {
    expect(hasActiveRole(party({}, roles as Role[]), RoleType.DIRECTOR)).toBe(expected)
  })

  it.each([
    ['organization', { organizationName: 'ACME LTD.', firstName: 'Ignored' }, 'ACME LTD.'],
    ['full name', { firstName: ' Jane ', middleInitial: 'Q', lastName: 'Doe' }, 'Jane Q Doe'],
    ['middle name', { firstName: 'Jane', middleName: 'Quinn', lastName: 'Doe' }, 'Jane Quinn Doe'],
    ['no middle name', { firstName: 'Jane', lastName: 'Doe' }, 'Jane Doe'],
    ['nothing', {}, '']
  ])('getPartyName: %s', (_case, officer, expected) => {
    expect(getPartyName(party(officer))).toBe(expected)
  })
})
