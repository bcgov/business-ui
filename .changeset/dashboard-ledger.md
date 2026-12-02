---
"@sbc-connect/nuxt-business-base": patch
---

Business ledger fixes for the business dashboard
- A filing with status `APPROVED` shows the "filing pending" body (the check only tested `PAID`).
- A filing with status `PENDING` (paid, not processed yet) shows a "PENDING | PAYMENT COMPLETED" subtitle and a "paid, but still being processed" body.
- After a 403 on a filing's comments, the item no longer shows its "Details (N)" count and the comments are not fetched again.
- A filing's court order shows "**Court Order Number:** <number>" first, then "**Court Order Detail:** <detail>", with bold labels (was the detail text with no label, above the number).
