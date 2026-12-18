---
"@sbc-connect/nuxt-business-base": minor
---

Validation errors: bump `@sbc-connect/nuxt-pay` to 0.9.2 (nuxt-base 0.17.0, nuxt-forms 0.11.0), which prefixes validation error messages and `ConnectButtonControl` alert text with a red caution icon (set the `--connect-error-icon` CSS variable to `0` to turn it off). `FormAlertMessage` and the `FormDocumentUpload` "no documents" error show the same icon. `FormCourtOrderPoa`: the court order number error is the default `UFormField` error (custom `#error` slot, its `aria-live` span and the `court-order-number-error` test id removed). `text.pleaseCompleteRequiredInfo` no longer starts with `< `. Alert text under a button now wraps at the button's width instead of widening the button.
