---
"@sbc-connect/nuxt-business-base": patch
---

A 401 reads as an expired session and a 403 always shows as "Access Restricted"
- `modal.error.business.init.401` and `modal.error.filing.init.401` read "Session Expired"; `openInitFilingErrorModal` shows Cancel / Log In for a 401 (`label.logIn`) and, for a 403 as for a 404, "Go to My Business Registry". The three sets of buttons come from one new util, `getInitErrorButtons(status)` (`app/utils/init-error-buttons.ts`).
- `useFiling().initFiling` waits for all of its requests and reports a 403 over any other failure (new `allOrForbidden`), so a user without access always sees "Access Restricted".
