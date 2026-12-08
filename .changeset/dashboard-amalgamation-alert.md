---
"@sbc-connect/nuxt-business-base": patch
---

Amalgamation alert details and two ledger fixes
- The amalgamation alert's details name the company the business is amalgamating into (or "a numbered company") and list the businesses involved, marking the current one; staff also get the amalgamation's filing id, linked to its registration's dashboard. `BusinessAlertItem` gains an optional `amalgamation`, and `BusinessWarning.data` declares `amalgamatingBusinesses`, `resultingBusinessName`, `filingId` and `resultingBusinessIdentifier`.
- A rejected filing's subtitle no longer shows "EFFECTIVE as of <date>".
- A firm's completed voluntary dissolution shows its dissolution date as a date (was the date "at 12:00 am Pacific time").
