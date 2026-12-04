---
"@sbc-connect/nuxt-business-base": patch
---

Business ledger item actions for the business dashboard
- `BusinessLedger` takes an optional `getItemActionsFn` (extra drop-down items per filing) and `addDetailFn` (shows the "Add Detail" button to users with `DETAIL_COMMENTS`).
- Detail comments show the submitter's name to users with `DETAIL_COMMENTS` (was always "BC Registries Staff").
- `LDFlag` gains `EnableAnnualReportReminders`, `EnableViewAccess` and `SupportedFilingsConfig`; `AuthorizedAction` gains `AR_REMINDER_OPT_OUT`; `AllowedActions` declares `arReminder`.
- New `CorrectionType` enum (`CLIENT` / `STAFF`), moved from the corps app so the business dashboard shares it.
- The drop-down button beside a ledger item's main button has an accessible name ("More Actions"); it had none.
