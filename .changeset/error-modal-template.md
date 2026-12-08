---
"@sbc-connect/nuxt-business-base": patch
---

Error modals share one template and a 401 reads as an expired session
- New `ModalImportant`: icon on top, centred title, no close button; default slot below the title and an `actions` slot for the button row.
- New `ModalError` on that template; `useModal().errorModal` now opens it (same props as the connect error modal), so every error modal gets the new look.
- `modal.error.business.init.401` and `modal.error.filing.init.401` read "Session Expired"; `openInitFilingErrorModal` shows Cancel / Log In for a 401 (`label.logIn`) and "Go to Business Registry Dashboard" for a 403. 404 keeps "Go to My Business Registry". The three sets of buttons come from one new util, `getInitErrorButtons(status)` (`app/utils/init-error-buttons.ts`).
- `useFiling().initFiling` waits for all of its requests and reports a 403 over any other failure (new `allOrForbidden`), so a user without access always sees "Access Restricted".
