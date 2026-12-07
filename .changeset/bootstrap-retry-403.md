---
"@sbc-connect/nuxt-business-base": patch
---

The bootstrap filing fetch also retries a 403
- Right after a bootstrap filing completes, auth's affiliation lags the LEAR commit; LEAR will refuse a logged in user without access with a 403 (was a 401), so the retry covers both.
