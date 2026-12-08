---
"@sbc-connect/nuxt-business-base": patch
---

Switching account marks the business calls cached under the other accounts stale (new `account-switch-cache` plugin), so switching back fetches them again instead of reusing data up to a minute old.
