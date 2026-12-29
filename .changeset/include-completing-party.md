---
"@sbc-connect/nuxt-business-base": minor
---

Filing cards are titled inside the card instead of under a numbered heading above it.

- `FormCertify` and `FormConfirmAuthorization`: the title and description show inside the card, with a shield icon. BREAKING: the `order` prop is removed from both, so their sections are no longer numbered.
- `FormCertify`: the checkbox section is labelled "Certify Confirmation", and the checkbox text no longer turns red when the box is left unchecked (only the label and error message do), matching `FormConfirmAuthorization`.
- `FormConfirmAuthorization`: new `includeCompletingParty` prop, renders the completing party name and the authorization confirmation in one card titled "Completing Authorization".
- `FormDocumentDelivery`: the "Document Delivery" title shows inside the card, with a task icon, and the field labels line up with it. BREAKING: the `order` prop and the description are removed (i18n key `text.documentDeliveryDescription` removed).
- `FormDetail`: no heading above the card, and the field is labelled "Filing Detail". BREAKING: the `order` and `description` props are removed (i18n key `text.detailDescription` removed). New `filingName` prop: together with `filingDate` (which no longer shows anything on its own), shows "Correction for **{filingName}** filed on **{filingDate}**" (i18n key `text.correctionForFilingFiledOn`, replacing `text.correctionForRegistrationFiledOn`). The textarea is labelled "Add a detail that will appear on the ledger for this business" (`text.detailInputLabel`).
- `StaffPaymentFieldset`: new `hideTitle` prop, drops the numbered "Staff Payment" heading and labels the field "Staff Payment" instead of "Payment".
- `ManageCourtOrders`: the table heading uses the `i-ic-baseline-gavel` icon (was `i-mdi-gavel`).
