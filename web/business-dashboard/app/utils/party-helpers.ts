/** Whether the party holds the role today (not ceased). */
export const hasActiveRole = (party: OrgPerson, roleType: RoleType): boolean =>
  party.roles.some(role => role.roleType === roleType && !role.cessationDate)

/** The organization name, else the person's full name. */
export const getPartyName = (party: OrgPerson): string => {
  const { firstName, lastName, middleInitial, middleName, organizationName } = party.officer
  return organizationName || [firstName, middleInitial || middleName, lastName]
    .map(name => name?.trim())
    .filter(Boolean)
    .join(' ')
}
