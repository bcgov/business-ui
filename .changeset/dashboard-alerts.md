---
"@sbc-connect/nuxt-business-base": patch
---

Business alert additions for the business dashboard
- `BusinessAlert` adds `COMPLIANCE` and `RECEIVERSHIP` (with their `businessAlert.*` text); `ApiWarningType` adds `COMPLIANCE`.
- `useBusinessStore().businessAlerts` adds the compliance alert for a `COMPLIANCE` warning.
- `useBusinessStore().businessAlerts` ignores `goodStanding: false` for migrated entity types that have no annual reports (CEM, LIB, PAR, PFS, RLY, SB, TMY, XCP); a `NOT_IN_GOOD_STANDING` warning still shows the alert.
- The liquidation alert icon is red (`text-error`), as on the old business dashboard.
- The liquidation alert body shows the entity type (was blank: "This is undergoing liquidation"); good standing alert text reads "must be filed".
