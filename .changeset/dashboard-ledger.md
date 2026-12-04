---
"@sbc-connect/nuxt-business-base": patch
---

Business ledger fixes for the business dashboard
- A filing with status `APPROVED` shows the "filing pending" body (the check only tested `PAID`).
- A filing with status `PENDING` (paid, not processed yet) shows a "PENDING | PAYMENT COMPLETED" subtitle and a "paid, but still being processed" body.
- After a 403 on a filing's comments, the item no longer shows its "Details (N)" count and the comments are not fetched again.
- A filing's court order shows "**Court Order Number:** <number>" first, then "**Court Order Detail:** <detail>", with bold labels (was the detail text with no label, above the number).
- A temp registration's "<Filing> Complete" body and its Retrieve Business Information button only show on the completed application (were also on a withdrawn application and its notice of withdrawal).
- Fixed four mistyped translation keys in the ledger body texts: the overdue future effective voluntary dissolution heading showed `label.voluntaryDisolutionPending`, and the alteration, voluntary dissolution and limited restoration texts showed `test.thisCompany` when the business has no name.
