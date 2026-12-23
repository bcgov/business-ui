---
"@sbc-connect/nuxt-business-base": patch
---

ManageParties director cessation and effective date updates
- `ManageParties`: new `showCeasedTab` prop controls whether the Ceased tab is displayed; `showCeasedTabWhenEmpty` controls whether it remains visible when there are no ceased parties.
- `getDirectorChangeManagePartiesProps`: configures director management to default appointment dates to the filing effective date and hide the Effective Date input.
- Director cessation status is evaluated relative to an optional as-of date, allowing the filing effective date to determine which directors appear in the Active and Ceased tabs.
- Party action handling prevents removal of directors whose cessation dates are after the filing effective date.
- `openResetDirectorListModal`: adds a confirmation step before resetting the director list.
- Updated effective date display formatting to use abbreviated month names.
