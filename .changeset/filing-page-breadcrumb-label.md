---
"@sbc-connect/nuxt-business-base": minor
---

- `useFilingPage`: an optional `<i18nPrefix>.breadcrumb` key (interpolated with `i18nParams`) names the filing in the breadcrumb; it falls back to the h1. `filingText` exposes it as `breadcrumb`.
- `useFilingNavigation`: `filingLabel` accepts a ref or getter, so a breadcrumb label that depends on loaded data (eg the annual report year) is current when the breadcrumbs are set after init.
- `ManageOffices`: new `icon` prop for the table title (defaults to `i-mdi-domain`).
- New `bcreg` custom icon collection (`app/assets/icons`, bundled client side): `i-bcreg-office-address`, the design system office addresses building icon.
