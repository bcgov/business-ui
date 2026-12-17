---
"@sbc-connect/nuxt-business-base": minor
---

- `useFilingPageWatcher`: the default submit button label is now fee driven - `File and Pay` when the fee store total is above zero, `File Now` otherwise (eg a no fee filing, or staff selecting No Fee). The label refreshes in place as the fee total changes (no button control rebuild, so button alerts stay). Pass `submitFiling: { label }` to keep a custom label (officer change keeps `Submit`).
- New `label.fileAndPay` and `label.fileNow` i18n keys (moved from corps).
