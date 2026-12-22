---
"@sbc-connect/nuxt-business-base": minor
---

Filing cards are titled inside the card instead of under a numbered heading above it.

- `FormCertify` and `FormConfirmAuthorization`: the title and description show inside the card, with a shield icon. The `order` prop is removed from both.
- `FormCertify`: the checkbox section is labelled "Certify Confirmation", and the checkbox text no longer turns red when the box is left unchecked (only the label and error message do), matching `FormConfirmAuthorization`.
- `FormConfirmAuthorization`: new `includeCompletingParty` prop, renders the completing party name and the authorization confirmation in one card titled "Completing Authorization".
- `FormDocumentDelivery`: the "Document Delivery" title shows inside the card, with a task icon, and the field labels line up with it. The `order` prop and the description are removed (i18n key `text.documentDeliveryDescription` removed).
- `FormDetail`: no heading above the card, and the field is labelled "Filing Detail". The `order` and `description` props are removed (i18n key `text.detailDescription` removed). New `filingName` prop: with `filingDate`, shows "Correction for **{filingName}** filed on **{filingDate}**" (i18n key `text.correctionForFilingFiledOn`, replacing `text.correctionForRegistrationFiledOn`). The textarea is labelled "Add a detail that will appear on the ledger for this business" (`text.detailInputLabel`).
- `StaffPaymentFieldset`: new `hideTitle` prop, drops the numbered "Staff Payment" heading and labels the field "Staff Payment" instead of "Payment".
- Section and card icons use the design's darker blue (`text-midnightBlue-900`, #003366) instead of `text-primary`: the `FormCertify`, `FormConfirmAuthorization` and `FormDocumentDelivery` card icons, and the table heading icons of `ManageAmalgamation`, `ManageCourtOrders`, `ManageOffices`, `ManageParties`, `ManageShareStructure` and `ManageYourCompany`.
