---
"@sbc-connect/nuxt-business-base": patch
---

Bootstrap store and temp registration updates for the business dashboard
- `useBusinessBootstrapStore` also returns `bootstrapFilingStatus`, `bootstrapFilingType`, `bootstrapLegalType`, `bootstrapNrNumber`, `isPending`, `isTodo`, `linkedNr`, `linkedNrInvalid` and `linkedNrInvalidType` (already computed, previously internal).
- `useBusinessBootstrapStore().init(tempRegId, force)` now forwards `force` to the bootstrap filing fetch.
- The bootstrap filing fetch retries a 401 (3 times, 1.5s apart): auth's affiliation can lag the filing completing.
- `isTempRegIdentifier` no longer treats tramway identifiers (`TMY` + 7 digits) as temporary registrations.
- `BusinessData` declares the optional `restorationExpiryDate`.
