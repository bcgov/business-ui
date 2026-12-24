# @sbc-connect/nuxt-business-base

## 0.31.0

### Minor Changes

- [#637](https://github.com/bcgov/business-ui/pull/637) [`0fa9cb7`](https://github.com/bcgov/business-ui/commit/0fa9cb7d9b0cbfc5989b45407528721b6760161a) Thanks [@kialj876](https://github.com/kialj876)! - Court order filing follow-up (required document and details, supporting documents checkbox, radio default)
  - `getCourtOrderPoaFullSchema`: with `isFileAndDetailsRequired` an active court order document is now required (`validation.courtOrderDocumentRequired` on `files`); order details no longer satisfy the rule
  - `getCourtOrderPoaFullSchema`: with `isFileAndDetailsRequired` the order details are also required (`connect.validation.fieldRequired` on `orderDetails`); `FormCourtOrderPoaFields` sets `aria-required` on the details textarea
  - `FormCourtOrderPoaFullFileUpload` / `FormCourtOrderPoaFields`: new `courtOrderFileError` prop renders that error under the Upload Court Order button (`FormCourtOrderPoaFullFiling` passes it)
  - `FormCourtOrderPoaFullFileUpload` checkbox variant: "Add supporting documents" is always enabled; unchecking with supporting documents uploaded asks first (`modal.removeSupportingDocs`, `label.removeDocuments`) and Remove Documents removes them all
  - Radio groups: the default (list) radio ring is now `ring-neutral`, matching the checkbox
  - BREAKING: `validation.enterCourtOrderOrUploadFile` is removed
  - BREAKING: the `isFileOrDetailsRequired` schema context option and component prop (`FormCourtOrderPoaFields`, `FormCourtOrderPoaFullFileUpload`, its fieldset) are renamed `isFileAndDetailsRequired`

- [#652](https://github.com/bcgov/business-ui/pull/652) [`b23c559`](https://github.com/bcgov/business-ui/commit/b23c559802c6fc662ff7a4da46f85b401634f37e) Thanks [@mruff-aeq](https://github.com/mruff-aeq)! - - `useFilingPage`: an optional `<i18nPrefix>.breadcrumb` key (interpolated with `i18nParams`) names the filing in the breadcrumb; it falls back to the h1. `filingText` exposes it as `breadcrumb`.
  - `useFilingNavigation`: `filingLabel` accepts a ref or getter, so a breadcrumb label that depends on loaded data (eg the annual report year) is current when the breadcrumbs are set after init.
  - `ManageOffices`: new `icon` prop for the table title (defaults to `i-mdi-domain`).
  - New `bcreg` custom icon collection (`app/assets/icons`, bundled client side): `i-bcreg-office-address`, the design system office addresses building icon.

- [#659](https://github.com/bcgov/business-ui/pull/659) [`9cf6fd8`](https://github.com/bcgov/business-ui/commit/9cf6fd84caad705a91b6bd14e323fa971b46ad1a) Thanks [@mruff-aeq](https://github.com/mruff-aeq)! - - `useFilingPageWatcher`: the default submit button label is now fee driven - `File and Pay` when the fee store total is above zero, `File Now` otherwise (eg a no fee filing, or staff selecting No Fee). The label refreshes in place as the fee total changes (no button control rebuild, so button alerts stay). Pass `submitFiling: { label }` to keep a custom label (officer change keeps `Submit`).
  - New `label.fileAndPay` and `label.fileNow` i18n keys (moved from corps).

- [#663](https://github.com/bcgov/business-ui/pull/663) [`010885e`](https://github.com/bcgov/business-ui/commit/010885ed58a074956449ab80ecaa13c1e6cb4609) Thanks [@kialj876](https://github.com/kialj876)! - Validation errors: bump `@sbc-connect/nuxt-pay` to 0.9.2 (nuxt-base 0.17.0, nuxt-forms 0.11.0), which prefixes validation error messages and `ConnectButtonControl` alert text with a red caution icon (set the `--connect-error-icon` CSS variable to `0` to turn it off). `FormAlertMessage` and the `FormDocumentUpload` "no documents" error show the same icon. `FormCourtOrderPoa`: the court order number error is the default `UFormField` error (custom `#error` slot, its `aria-live` span and the `court-order-number-error` test id removed). `text.pleaseCompleteRequiredInfo` no longer starts with `< `. Alert text under a button now wraps at the button's width instead of widening the button.

### Patch Changes

- [#654](https://github.com/bcgov/business-ui/pull/654) [`7a1286a`](https://github.com/bcgov/business-ui/commit/7a1286a3a560da97c3a10b0dac891172e319870d) Thanks [@kialj876](https://github.com/kialj876)! - Switching account marks the business calls cached under the other accounts stale (new `account-switch-cache` plugin), so switching back fetches them again instead of reusing data up to a minute old.

- [#667](https://github.com/bcgov/business-ui/pull/667) [`70179b3`](https://github.com/bcgov/business-ui/commit/70179b399db763230ca0846c19ac5fe87c81ac09) Thanks [@meawong](https://github.com/meawong)! - ManageParties director cessation and effective date updates
  - `ManageParties`: new `showCeasedTab` prop controls whether the Ceased tab is displayed; `showCeasedTabWhenEmpty` controls whether it remains visible when there are no ceased parties.
  - `getDirectorChangeManagePartiesProps`: configures director management to default appointment dates to the filing effective date and hide the Effective Date input.
  - Director cessation status is evaluated relative to an optional as-of date, allowing the filing effective date to determine which directors appear in the Active and Ceased tabs.
  - Party action handling prevents removal of directors whose cessation dates are after the filing effective date.
  - `openResetDirectorListModal`: adds a confirmation step before resetting the director list.
  - Updated effective date display formatting to use abbreviated month names.

- [#651](https://github.com/bcgov/business-ui/pull/651) [`a11fdbc`](https://github.com/bcgov/business-ui/commit/a11fdbcb32985d1cd17f751b19cf7a3a96e7947e) Thanks [@kialj876](https://github.com/kialj876)! - The bootstrap filing fetch also retries a 403
  - Right after a bootstrap filing completes, auth's affiliation lags the LEAR commit; LEAR will refuse a logged in user without access with a 403 (was a 401), so the retry covers both.

- [#651](https://github.com/bcgov/business-ui/pull/651) [`a11fdbc`](https://github.com/bcgov/business-ui/commit/a11fdbcb32985d1cd17f751b19cf7a3a96e7947e) Thanks [@kialj876](https://github.com/kialj876)! - `BusinessAlerts` item titles use the base text size (was small), matching the ledger item titles

- [#651](https://github.com/bcgov/business-ui/pull/651) [`a11fdbc`](https://github.com/bcgov/business-ui/commit/a11fdbcb32985d1cd17f751b19cf7a3a96e7947e) Thanks [@kialj876](https://github.com/kialj876)! - `BusinessHelpContact` now shows the BC Registries staff numbers and hours
  - Default changed: Toll Free 1-877-526-1526, Victoria Office 250-387-7848, Monday to Friday 9:00am - 4:00pm (was 1-877-370-1033, 1-250-370-1033, 8:30am - 4:30pm). Every app using the component shows the new numbers.
  - The toll free label now reads "Canada and U.S. Toll Free:".
  - New app config key `businessHelpContact`: `'registries'` (default) or `'maximus'` for the previous numbers and hours, kept as translations under `contactInfo.maximus`. The email is the same for both.

- [#645](https://github.com/bcgov/business-ui/pull/645) [`d345a71`](https://github.com/bcgov/business-ui/commit/d345a71cf6cf538bee13fabd9fc3e0f0bdd5f3c5) Thanks [@eve-git](https://github.com/eve-git)! - `ManageYourCompanySectionContactInfo`: long email addresses now wrap within their column instead of overflowing the Registered Office Contact Information grid.

- [#632](https://github.com/bcgov/business-ui/pull/632) [`9cbacd5`](https://github.com/bcgov/business-ui/commit/9cbacd5f51c729f9b24625a4191920f6bb24389a) Thanks [@benjamin-bc-gov](https://github.com/benjamin-bc-gov)! - `FormCourtOrderPoaFullFileUpload`: accept court order and supporting document PDFs of any page size (legal size court documents were rejected); encrypted and corrupt files are still rejected. Removes `validation.invalidPageSizeLetterNamed`.

- [#649](https://github.com/bcgov/business-ui/pull/649) [`6f5cb50`](https://github.com/bcgov/business-ui/commit/6f5cb5023b1cd7636d465d39e5baa1dbb45c48f5) Thanks [@kialj876](https://github.com/kialj876)! - `FormCourtOrderPoaFullFiling`: changing the details, the files or the "Add supporting documents" checkbox only revalidates fields already showing an error (it raised the details and document errors whenever any error was showing); changing the Plan of Arrangement checkbox no longer clears the section's errors.

- [#641](https://github.com/bcgov/business-ui/pull/641) [`f78db2e`](https://github.com/bcgov/business-ui/commit/f78db2ec5dd4867d29fce07506e697a416290513) Thanks [@kialj876](https://github.com/kialj876)! - Business alert additions for the business dashboard
  - `BusinessAlert` adds `COMPLIANCE` and `RECEIVERSHIP` (with their `businessAlert.*` text); `ApiWarningType` adds `COMPLIANCE`.
  - `useBusinessStore().businessAlerts` adds the compliance alert for a `COMPLIANCE` warning.
  - `useBusinessStore().businessAlerts` ignores `goodStanding: false` for migrated entity types that have no annual reports (CEM, LIB, PAR, PFS, RLY, SB, TMY, XCP); a `NOT_IN_GOOD_STANDING` warning still shows the alert.
  - The liquidation alert icon is red (`text-error`), as on the old business dashboard.
  - The liquidation alert body shows the entity type (was blank: "This is undergoing liquidation"); good standing alert text reads "must be filed".

- [#651](https://github.com/bcgov/business-ui/pull/651) [`a11fdbc`](https://github.com/bcgov/business-ui/commit/a11fdbcb32985d1cd17f751b19cf7a3a96e7947e) Thanks [@kialj876](https://github.com/kialj876)! - Amalgamation alert details and two ledger fixes
  - The amalgamation alert's details name the company the business is amalgamating into (or "a numbered company") and list the businesses involved, marking the current one; staff also get the amalgamation's filing id, linked to its registration's dashboard. `BusinessAlertItem` gains an optional `amalgamation`, and `BusinessWarning.data` declares `amalgamatingBusinesses`, `resultingBusinessName`, `filingId` and `resultingBusinessIdentifier`.
  - A rejected filing's subtitle no longer shows "EFFECTIVE as of <date>".
  - A firm's completed voluntary dissolution shows its dissolution date as a date (was the date "at 12:00 am Pacific time").

- [#641](https://github.com/bcgov/business-ui/pull/641) [`f78db2e`](https://github.com/bcgov/business-ui/commit/f78db2ec5dd4867d29fce07506e697a416290513) Thanks [@kialj876](https://github.com/kialj876)! - Bootstrap store and temp registration updates for the business dashboard
  - `useBusinessBootstrapStore` also returns `bootstrapFilingStatus`, `bootstrapFilingType`, `bootstrapLegalType`, `bootstrapNrNumber`, `isPending`, `isTodo`, `linkedNr`, `linkedNrInvalid` and `linkedNrInvalidType` (already computed, previously internal).
  - `useBusinessBootstrapStore().init(tempRegId, force)` now forwards `force` to the bootstrap filing fetch.
  - The bootstrap filing fetch retries a 401 (3 times, 1.5s apart): auth's affiliation can lag the filing completing.
  - `isTempRegIdentifier` no longer treats tramway identifiers (`TMY` + 7 digits) as temporary registrations.
  - `BusinessData` declares the optional `restorationExpiryDate`.

- [#647](https://github.com/bcgov/business-ui/pull/647) [`1229f9c`](https://github.com/bcgov/business-ui/commit/1229f9cce50aa62bb6345b1e22b3aa29a4a48539) Thanks [@kialj876](https://github.com/kialj876)! - Business ledger item actions for the business dashboard
  - `BusinessLedger` takes an optional `getItemActionsFn` (extra drop-down items per filing) and `addDetailFn` (shows the "Add Detail" button to users with `DETAIL_COMMENTS`).
  - Detail comments show the submitter's name to users with `DETAIL_COMMENTS` (was always "BC Registries Staff").
  - `LDFlag` gains `EnableAnnualReportReminders`, `EnableViewAccess` and `SupportedFilingsConfig`; `AuthorizedAction` gains `AR_REMINDER_OPT_OUT`; `AllowedActions` declares `arReminder`.
  - New `CorrectionType` enum (`CLIENT` / `STAFF`), moved from the corps app so the business dashboard shares it.
  - The drop-down button beside a ledger item's main button has an accessible name ("More Actions"); it had none.

- [#647](https://github.com/bcgov/business-ui/pull/647) [`1229f9c`](https://github.com/bcgov/business-ui/commit/1229f9cce50aa62bb6345b1e22b3aa29a4a48539) Thanks [@kialj876](https://github.com/kialj876)! - Business ledger fixes for the business dashboard
  - A filing with status `APPROVED` shows the "filing pending" body (the check only tested `PAID`).
  - A filing with status `PENDING` (paid, not processed yet) shows a "PENDING | PAYMENT COMPLETED" subtitle and a "paid, but still being processed" body.
  - After a 403 on a filing's comments, the item no longer shows its "Details (N)" count and the comments are not fetched again.
  - A filing's court order shows "**Court Order Number:** <number>" first, then "**Court Order Detail:** <detail>", with bold labels (was the detail text with no label, above the number).
  - A temp registration's "<Filing> Complete" body and its Retrieve Business Information button only show on the completed application (were also on a withdrawn application and its notice of withdrawal).
  - Fixed four mistyped translation keys in the ledger body texts: the overdue future effective voluntary dissolution heading showed `label.voluntaryDisolutionPending`, and the alteration, voluntary dissolution and limited restoration texts showed `test.thisCompany` when the business has no name.

- [#651](https://github.com/bcgov/business-ui/pull/651) [`a11fdbc`](https://github.com/bcgov/business-ui/commit/a11fdbcb32985d1cd17f751b19cf7a3a96e7947e) Thanks [@kialj876](https://github.com/kialj876)! - `BusinessAlerts` heading has the same height and spacing above its list as the business dashboard's other section headings

- [#654](https://github.com/bcgov/business-ui/pull/654) [`7a1286a`](https://github.com/bcgov/business-ui/commit/7a1286a3a560da97c3a10b0dac891172e319870d) Thanks [@kialj876](https://github.com/kialj876)! - A 401 reads as an expired session and a 403 always shows as "Access Restricted"
  - `modal.error.business.init.401` and `modal.error.filing.init.401` read "Session Expired"; `openInitFilingErrorModal` shows Cancel / Log In for a 401 (`label.logIn`) and, for a 403 as for a 404, "Go to My Business Registry". The three sets of buttons come from one new util, `getInitErrorButtons(status)` (`app/utils/init-error-buttons.ts`).
  - `useFiling().initFiling` waits for all of its requests and reports a 403 over any other failure (new `allOrForbidden`), so a user without access always sees "Access Restricted".

- [#658](https://github.com/bcgov/business-ui/pull/658) [`0e89338`](https://github.com/bcgov/business-ui/commit/0e8933864438262cf319696c43e118455aad07b6) Thanks [@meawong](https://github.com/meawong)! - Update connect-pay dependency and add reusable form review components (FormReviewList and FormReviewRow) for
  displaying structured, read-only form data.

- [#665](https://github.com/bcgov/business-ui/pull/665) [`4d89d1b`](https://github.com/bcgov/business-ui/commit/4d89d1b6b2e9cb7778303c3f3fb0b01f7a05c37c) Thanks [@kialj876](https://github.com/kialj876)! - Modals grow with their button row on desktop
  - `app.config.ts` `ui.modal`: from 640px up a modal is as wide as its button row needs on one line, from the default 512px up to 720px; text never widens it. Reaches every modal an app opens, the connect `baseModal` / `errorModal` included (their centred `flex-wrap` button row stops wrapping).

- [#633](https://github.com/bcgov/business-ui/pull/633) [`4597681`](https://github.com/bcgov/business-ui/commit/459768165709d077f393fe1fe13e46142e4a94b4) Thanks [@meawong](https://github.com/meawong)! - Add a staff variant to `FormConfirmAuthorization` with a required Completing Party name field
  - New optional `showCompletingParty` prop shows a required Completing Party field above the authorization section and uses the completing party wording for the description and checkbox label. When `order` is passed, the two sections are numbered consecutively.
  - For all usages: the section heading now reads "Authorization", the date is shown in bold long format (e.g. "November 24, 2026"), "Business Corporations Act" is italicized in the offence note, and only the checkbox border (not the label text) turns red on validation failure.
  - `getConfirmAuthorizationSchema` now includes an optional `completingParty` field, so existing callers are unaffected.
  - Added `getConfirmAuthorizationStaffSchema` (completing party required, trimmed) and `getConfirmAuthorizationDefaults` (unchecked, empty starting state).

## 0.30.0

### Minor Changes

- [#626](https://github.com/bcgov/business-ui/pull/626) [`baaa450`](https://github.com/bcgov/business-ui/commit/baaa450140ad54620c49baf41e091a632f5cd3cd) Thanks [@eve-git](https://github.com/eve-git)! - `FormAddress` delivery addresses cannot be a PO Box by default (`noPoBox` now defaults to `true`), with the "Address cannot be a PO Box" hint under the delivery street. Pass `noPoBox: false` to allow a PO Box delivery address (e.g. liquidators); the hint is hidden then.

- [#617](https://github.com/bcgov/business-ui/pull/617) [`3a4c793`](https://github.com/bcgov/business-ui/commit/3a4c793baad76a424dfb1f7511112cba14fd457c) Thanks [@eve-git](https://github.com/eve-git)! - Refactor ManageAmalgamation component and useManageAmalgamation composable
  - Moved amalgamation component and composable to be under the `/manage` directory.
  - Combined the amalgamating business and statement models into a single `active-subject` model, typed by the new `getActiveAmalgamationSchema()` zod discriminated union (`key: 'business' | 'statement'`), matching ManageShareStructure. Removed the `active-amal-stmnt` model, and the default model name is now `activeSubject`. Consumers nested in a parent UForm pass `model-name="<key>.value"`.
  - Removed `getActiveAmalgamationCorrectSchema`/`getActiveAmalgamationCorrectStatementSchema` and their types; `addSubject`, `editSubject` and `updateStatement` in useManageAmalgamation now take `ActiveAmalgamationSchema`.
  - Moved `preventActions` and `actionPreventedSignal` into `ManageAmalgamationProps` - not available on the readonly variants.
  - ManageAmalgamation now uses useManageCommon for variants, allowed actions, label overrides and alerts, and shows the task guard alert when an action is prevented from the table or statement.
  - ManageAmalgamationStatement now receives the parent `stateKey`.
  - useManageAmalgamation uses cloneDeep and getIsExistingRecord, and undoSubject no longer shares a reference between the old and new state.
  - TableAmalgamation syncs isEditing from the expanded state and accepts `hideActionsWhen`.

- [#612](https://github.com/bcgov/business-ui/pull/612) [`cc32bca`](https://github.com/bcgov/business-ui/commit/cc32bca4009a0af1a89a366ad009e7e8372b0b59) Thanks [@eve-git](https://github.com/eve-git)! - Refactor ManageCourtOrders component and useManageCourtOrders composable
  - Moved court order component and composable to be under the `/manage` directory.
  - Renamed the active court order model to `active-subject` and the default `modelName` to `activeSubject`.
  - Moved `preventActions` and `actionPreventedSignal` into `ManageCourtOrdersProps` - not available on the readonly variants.
  - ManageCourtOrders now uses useManageCommon for variants, allowed actions, label overrides and alerts.
  - useManageCourtOrders uses cloneDeep and getIsExistingRecord, and undoSubject no longer shares a reference between the old and new state.
  - TableCourtOrder syncs isEditing from the expanded state.

- [#618](https://github.com/bcgov/business-ui/pull/618) [`f68b7c7`](https://github.com/bcgov/business-ui/commit/f68b7c7bc422940ef3e28ad2e8598542b1be8d91) Thanks [@meawong](https://github.com/meawong)! - Add the FormReviewWrapper component and enable view-only mode for staff viewing drafts not marked as staff-filed.

- [#624](https://github.com/bcgov/business-ui/pull/624) [`bbe3b00`](https://github.com/bcgov/business-ui/commit/bbe3b0068197066f45768aa91545b4dc1bf1814d) Thanks [@kialj876](https://github.com/kialj876)! - Court order form redesign (plain court order section, standalone filing section and the correction sub form)
  - `FormCourtOrderPoa`: one "Court Order" row with the number above the Plan of Arrangement checkbox; the hint (`text.courtOrderNumberHint`) sits in the card above the input and the error shows under the input with the caution icon; input label is `label.courtOrderNumberIfExists`; checking Plan of Arrangement with no number shows `validation.courtOrderNumberRequired` right away
  - `FormCourtOrderPoaFields`: one "Court Order" row with the number above the Plan of Arrangement checkbox; "Court Order Details" is a multi-line `ConnectTextarea` that autogrows and stays resizable (`label.courtOrderDetails` / `label.courtOrderDetailsOpt`)
  - `FormCourtOrderPoaFullFileUpload`: opt-in `supportingDocsCheckbox` variant puts the supporting documents upload behind an "Add supporting documents" checkbox (`v-model:has-supporting-docs`, `label.addSupportingDocuments`, `supportingDocsError`) - disabled while supporting documents exist; without it the supporting upload always shows, as before
  - `getCourtOrderPoaFullSchema`: UI-only `hasSupportingDocs` field (derived true from the files on parse, omitted from the manage court orders edit equality check); with `isFileOrDetailsRequired` it errors with `validation.addSupportingDocsOrUncheck` when checked with nothing uploaded; new `hasActiveSupportingDoc` helper
  - `FormCourtOrderPoaFullFiling`: uses the checkbox variant and no longer renders a visible legend (the fieldset keeps its accessible name)
  - `FormCourtOrderPoaFullFileUploadItem.readonly`: hides the file actions for review displays
  - Court order max upload size is now 50 MB
  - BREAKING: `FormCourtOrderPoaFullFiling` `order` prop is removed
  - BREAKING: `label.courtOrderText`, `label.addCourtOrderText`, `label.addCourtOrderTextOpt`, `label.courtOrderNumberOpt` and `text.courtOrderAndPoaDescription` are removed

- [#630](https://github.com/bcgov/business-ui/pull/630) [`f4d2ce9`](https://github.com/bcgov/business-ui/commit/f4d2ce9295d058d95ca342f87330416fdb511010) Thanks [@eve-git](https://github.com/eve-git)! - `getToday()` now defaults to pacific time (`America/Vancouver`) instead of UTC, so dates set from "today" match the business's local date. Callers that pass no timezone (filing header `date`, role cessation dates) now get the pacific date; pass `'UTC'` explicitly to keep the old behaviour.

- [#628](https://github.com/bcgov/business-ui/pull/628) [`bef0735`](https://github.com/bcgov/business-ui/commit/bef073566ebfadb786e29643d7e8c26f10707b8c) Thanks [@leodube-aot](https://github.com/leodube-aot)! - Public business tombstone: show an "IN LIQUIDATION" badge when the business has `inLiquidation` set, alongside the existing non-active state badge.

- [#604](https://github.com/bcgov/business-ui/pull/604) [`ca89e31`](https://github.com/bcgov/business-ui/commit/ca89e314c6caafe90f9f1928c526ac94305c7043) Thanks [@deetz99](https://github.com/deetz99)! - Add filing section validation support to business services and ManageYourCompany component
  
  - Add `validateFilingSection` endpoint service and query options for partial filing validations
  - Update `ManageYourCompany` to accept `filingType` and `filingSubType` props
  - Pass filing context to `getActiveYourCompanySchema` to enable asynchronous legal name designation validation

- [#629](https://github.com/bcgov/business-ui/pull/629) [`4962163`](https://github.com/bcgov/business-ui/commit/4962163fb24c06c74e031415db6bdc78a0acb8c7) Thanks [@eve-git](https://github.com/eve-git)! - `ManageParties` renders a liquidator specific sub form (`FormLiquidatorDetails`) when `roleType` is Liquidator, in place of `FormPartyDetails`:
  - "Appointed by" the company or the court (required), with a required court order number when appointed by the court. Stored on the liquidator role's `meta` (`appointmentMethod`, `courtOrderNumber`), matching the business-schemas relationship schema.
  - A required effective date, stored on the liquidator role's `appointmentDate` (bounded by `partyFormProps.effectiveDateBounds`).

- [#614](https://github.com/bcgov/business-ui/pull/614) [`1e71b17`](https://github.com/bcgov/business-ui/commit/1e71b17a992602f0e7b5a80102db155606947ee0) Thanks [@mruff-aeq](https://github.com/mruff-aeq)! - Address form options for the Review Imported Data filing
  - New `AddressFormProps` (`bcCanadaOnly`, `validateOnOpen`, `noPoBox`, `hideSameAs`, `disabledFields`) is the single way to configure `FormAddress` from `FormOfficeDetails`, `FormPartyDetails`, `ManageOffices` (`addressFormProps`) and `ManageParties` (`partyFormProps.addressFormProps`).
  - BREAKING: `bcCanadaOnly` and `validateOnOpen` moved off `ManageOffices` / `FormOfficeDetails` / `FormPartyDetails` / `partyFormProps` into `addressFormProps` (e.g. `bc-canada-only` becomes `:address-form-props="{ bcCanadaOnly: true }"`).
  - `getAddressSchema` / `getAddressWithIdSchema` take a `noPoBox` option: the delivery address street cannot be a PO Box. Off by default.
  - `hideSameAs` drops the 'same as mailing' checkbox; the caller keeps `sameAs` false on the model.
  - `disabledFields` renders the listed inputs disabled and skips their validation errors (`getEditableAddressErrors`).

- [#621](https://github.com/bcgov/business-ui/pull/621) [`ab1b60d`](https://github.com/bcgov/business-ui/commit/ab1b60dc3b0e5a99195bb566ac65078eccd3cfe8) Thanks [@deetz99](https://github.com/deetz99)! - Update dependencies to latest: Nuxt, pdfjs, formatjs/intl-datetimeformat, connect-pay.

- [#616](https://github.com/bcgov/business-ui/pull/616) [`412bc3b`](https://github.com/bcgov/business-ui/commit/412bc3ba48e88d33894bc2211148d7065d2d0dd6) Thanks [@kialj876](https://github.com/kialj876)! - Draft rebase: resume a draft over filings staff made since it was saved
  - BREAKING: `initFiling(businessId, filingName, options)` takes an options object (`filingSubType`, `draftId`, `parties`, `offices`, `shareClasses`, `nameTranslations`, `resolutions`) and returns each requested section merged with the draft; `mergeDraftOffices: false` for read-only offices
  - BREAKING: `getBusinessAddresses(businessId, officeTypes?, date?, force?)` returns UI-shaped rows only; the `'table'` form, `formatAddressTableState` and `formatDraftTableState` are removed
  - BREAKING: `saveOrUpdateDraftFiling(identifier, body, isSubmission, filingId?, opts?)` - last argument is `{ baseTransactionId?, headers? }`
  - `saveOrSubmitFiling`: sends `baseTransactionId` from `useDraftRebase().getSaveOptions`; `syncUrlDraftParam` option
  - new `useDraftRebase`, `utils/draft-rebase`, `useBusinessService.getFilingChanges`, `useBusinessQuery.filingChanges` / `filingChangesOptions`: resolve the Legal API `/changes` report against the draft
  - `getBusinessParties(..., force)`
  - `getCachedOrFetch(options, force)`: a forced fetch joins a request already in flight instead of aborting it
  - `TableBusinessState.modifiedByStaff`, "MODIFIED BY STAFF" badge in `getTableBadges` (shown only while the row has no action of its own; undo brings it back), `ManageYourCompanyFieldBadge` `modifiedByStaff` prop
  - new `AlertDraftRebase`: the warning under a filing heading listing what staff changed per section since the draft was started (reads `useDraftRebase().report`; hidden until a draft is rebased); `DraftChangeConflict` / `DraftChangeApplied` / `DraftChangeAbsorbed` gain the Legal API's `change: added | modified | removed`; `resolveDraftConflicts` pairs share classes by `rowId` before name (a staff rename substitutes the renamed class instead of keeping the draft's old-name row beside it); `courtOrders` joins `DraftChangesSection` / `StaffModifiedKeys` / `staleIds` (correction drafts: the draft's row for a court order staff changed is dropped so the current one shows through, badged by id)
  - `useFilingModals().openDraftStaleModal`: `openSaveFilingErrorModal` shows it instead of the generic error when a rebased submission hit 409 (the work is parked as a draft; "Review Changes" reloads the page, "Return to My Business" leaves)
  - BREAKING: the dead `useFilingModals().openPendingTaskOnSaveOrSubmitModal` and its `modal.error.filing.pendingTaskOnSaveOrSubmit` strings are removed
  - `useFilingPage().submitFiling` keeps the resumed draft id in the url when the failed submit carried no filing
  - `useFilingModals().openGetDraftChangesErrorModal`: `initFiling` opens it and returns no draft when the changes report fails for any reason but a 404 (the 404 still resumes the draft as saved)
  - `BusinessLedgerItem.filedByStaff` (optional, copied onto the bootstrap ledger item) - the submitter side legal-api reports on every ledger row

- [#606](https://github.com/bcgov/business-ui/pull/606) [`e3927e6`](https://github.com/bcgov/business-ui/commit/e3927e6f4815f61e26fc0416ddcb4ab13afdc010) Thanks [@eve-git](https://github.com/eve-git)! - Refactor ManageOffices component and useManageOffices composable
  - Moved office component and composable to be under the `/manage` directory.
  - Renamed the active office model to `active-subject` and the default `modelName` to `activeSubject`.
  - Moved `preventActions` and `actionPreventedSignal` into `ManageOfficesProps` - not available on the readonly variants.

### Patch Changes

- [#623](https://github.com/bcgov/business-ui/pull/623) [`941339a`](https://github.com/bcgov/business-ui/commit/941339a67539b5b5fed3166dab5874ead1d17d33) Thanks [@eve-git](https://github.com/eve-git)! - `FormAddress` "Delivery Address same as Mailing Address" works with the delivery-only rules (`bcCanadaOnly: 'delivery'`, `noPoBox`):
  - While checked, the delivery address mirrors mailing address edits instead of resetting and unchecking.
  - A delivery-only error (e.g. a PO Box street, or outside BC when only the delivery address must be in BC) unchecks it and shows the delivery inputs, prefilled with the mailing address, with the error. The page scrolls to the first delivery error and focuses it. Errors both addresses share stay on the mailing inputs with the box left checked.
  - The box is greyed out while the mailing address cannot be used as the delivery address.

- [#631](https://github.com/bcgov/business-ui/pull/631) [`a7ad5c7`](https://github.com/bcgov/business-ui/commit/a7ad5c7eccbe4db9ab8c820a25eb516dbe97f810) Thanks [@eve-git](https://github.com/eve-git)! - `FormAddress`: with "same as" checked and both addresses required in BC (e.g. the liquidation records office), moving the mailing province out of BC and back no longer unchecks "same as" and leaves a stale "Address must be in British Columbia" error on the delivery address. Re-checking the filled fields now replaces their previous errors instead of only adding new ones.

- [#613](https://github.com/bcgov/business-ui/pull/613) [`1773c70`](https://github.com/bcgov/business-ui/commit/1773c70b1399a7717cc128c0479288777a335a18) Thanks [@meawong](https://github.com/meawong)! - Update connect-pay dependency

- [#635](https://github.com/bcgov/business-ui/pull/635) [`84baf9b`](https://github.com/bcgov/business-ui/commit/84baf9b863a8e6114eacbd66cf13fd43e03849a7) Thanks [@eve-git](https://github.com/eve-git)! - Update deleted styling for all tables: the DELETED badge keeps its own style and is no longer greyed out with its deleted row in the offices and amalgamating businesses tables (only the name is greyed out), matching the other tables. The badge style is now one shared `DELETED_BADGE_CLASS`, used by the table badges and the court order file list.

- [#622](https://github.com/bcgov/business-ui/pull/622) [`e29be5b`](https://github.com/bcgov/business-ui/commit/e29be5b269ad9efd57e27036127cc4a8fab0442c) Thanks [@benjamin-bc-gov](https://github.com/benjamin-bc-gov)! - Folio or Reference Number accepts up to 50 characters in every filing, matching the account record and the filing schema, so a business's default folio always passes validation.

- [#609](https://github.com/bcgov/business-ui/pull/609) [`04db065`](https://github.com/bcgov/business-ui/commit/04db0650fa685ac564055872048d0c8442b3356a) Thanks [@benjamin-bc-gov](https://github.com/benjamin-bc-gov)! - Party table: show the former name line in the neutral text token (gray-700, [#495057](https://github.com/bcgov/business-ui/issues/495057)) so it reads as secondary text next to the bold current name.

- [#619](https://github.com/bcgov/business-ui/pull/619) [`4b9e6f3`](https://github.com/bcgov/business-ui/commit/4b9e6f32a08f02cfd830b61d4490c91e20306eb9) Thanks [@mruff-aeq](https://github.com/mruff-aeq)! - `ManageOffices` `hideRemove` also hides Remove in the table row actions, including on an added row.

- [#619](https://github.com/bcgov/business-ui/pull/619) [`835ae50`](https://github.com/bcgov/business-ui/commit/835ae508be3c44f9fe67d09f90270f6967f80b8a) Thanks [@mruff-aeq](https://github.com/mruff-aeq)! - `FormAddress` renders `disabledFields` inputs as a flat grey box, without the input underline.

- [#611](https://github.com/bcgov/business-ui/pull/611) [`03a12fd`](https://github.com/bcgov/business-ui/commit/03a12fd3674095762905351550c57f1bbe145248) Thanks [@benjamin-bc-gov](https://github.com/benjamin-bc-gov)! - Folio, certify and confirm authorization boxes: 32px top and bottom padding with the default side padding, per the UX review, so the review page boxes share one outer spacing.

- [#625](https://github.com/bcgov/business-ui/pull/625) [`3cebf72`](https://github.com/bcgov/business-ui/commit/3cebf72ff8ea7804f3a6cf9c1c4be51c905d501b) Thanks [@kialj876](https://github.com/kialj876)! - Draft rebase: no warning or conflict for filings that changed nothing the draft holds
  - `AlertDraftRebase`: hidden when the report lists no changes (the unknown-base warning still shows)
  - `saveOrSubmitFiling`: a submission that hit 409 re-reads the `/changes` report for the parked draft and resubmits once at the new base when it lists no changes; `useDraftRebase().advanceBaseIfUnaffected`

## 0.29.0

### Minor Changes

- [#605](https://github.com/bcgov/business-ui/pull/605) [`fe091a2`](https://github.com/bcgov/business-ui/commit/fe091a28fbb471b054540bb983641859855fc0d1) Thanks [@mruff-aeq](https://github.com/mruff-aeq)! - ManageOffices / ManageParties: add a `before-table` slot for a notice above the table, a `validateOnOpen` option (ManageOffices prop / `partyFormProps.validateOnOpen`) that opens an address form with its validation errors shown, and `labelOverrides.invalidAddress` to mark incomplete mailing / delivery addresses in their table cells. FormAddress: `validateOnOpen` prop.
  
  FormAddress: the "Delivery Address same as Mailing Address" checkbox now leads the Delivery Address section (Components 2.0); the delivery inputs render under it while unchecked.

### Patch Changes

- [#603](https://github.com/bcgov/business-ui/pull/603) [`1d26c55`](https://github.com/bcgov/business-ui/commit/1d26c55137c280be3d3d42141ee1c87dc06af052) Thanks [@JazzarKarim](https://github.com/JazzarKarim)! - Corp info: Fix "Cemetary" typo to "Cemetery" in the CEM corp type descriptions and rename `CorpTypeCd.CEMETARY` to `CorpTypeCd.CEMETERY`.

- [#600](https://github.com/bcgov/business-ui/pull/600) [`f8121ba`](https://github.com/bcgov/business-ui/commit/f8121babd3b1addad162c3fa0808e410cc198281) Thanks [@benjamin-bc-gov](https://github.com/benjamin-bc-gov)! - Wrap the former name shown under a NAME_CHANGED party in parentheses, "(Formerly [OLD NAME])", to match the design

- [#598](https://github.com/bcgov/business-ui/pull/598) [`2000ea7`](https://github.com/bcgov/business-ui/commit/2000ea7d250e6b96e140437e38a4d72ef725146b) Thanks [@deetz99](https://github.com/deetz99)! - Share class formatter and name column util: Add fallback for possibly null or undefined name property from db.

- [#599](https://github.com/bcgov/business-ui/pull/599) [`18a1ec6`](https://github.com/bcgov/business-ui/commit/18a1ec6e7ecf00b2fc4addf18fa6312a861cce7e) Thanks [@meawong](https://github.com/meawong)! - Added a utility to resolve region codes to their display names.

## 0.28.0

### Minor Changes

- [#587](https://github.com/bcgov/business-ui/pull/587) [`9317b53`](https://github.com/bcgov/business-ui/commit/9317b53f45ade87238cc95299ccc27c4eaeee3b3) Thanks [@eve-git](https://github.com/eve-git)! - Refactor ManageParties component and useManageParties composable
  - Moved party component and composable to be under the `/manage` directory.
  - Renamed the active party model to `active-subject` and kept the default `modelName` as `activeParty`.
  - useManageParties only handles table state, accepts an optional `cleanupFn` and uses generic subject naming (`addSubject`, `removeSubject`, `undoSubject`, `editSubject`).
  - Table rows are now identified by `new.id` - new parties get a generated UI id which is not sent to the API.
  - ManageParties now uses useManageCommon for variants, allowed actions, label overrides and alerts.

- [#582](https://github.com/bcgov/business-ui/pull/582) [`2412e60`](https://github.com/bcgov/business-ui/commit/2412e60b598cd5629a3671291e971eb0a278941b) Thanks [@deetz99](https://github.com/deetz99)! - Refactor ManageShareStructure models and composable actions
  - Replaced separate class, series and date model with a single activeSubject model ref.
  - Simplify useManageShareStructure add, undo, remove, edit methods to handle multiple schema types using type predicates.
  - Update useManageCommon to accept multiple alert target IDs for a single model ref.
  - Moved share structure component and composable to be under the `/manage` directory.

- [#584](https://github.com/bcgov/business-ui/pull/584) [`5a838ba`](https://github.com/bcgov/business-ui/commit/5a838ba1832e0ae699af4910d5a659f937b2c78f) Thanks [@deetz99](https://github.com/deetz99)! - - formatOfficesApi: Include all offices if any have changes.
  - ManageShareStructure: handle standalone resolution date sync automatically
    - Add an optional `resolutionDate` property to `useManageShareStructure` options.
    - Sync standalone date input directly into the `resolutionDates` array whenever provided and valid.
    - Update `ManageShareStructure` to display all dates when in `readonly` variant or omit the active standalone date outside of readonly variant.

- [#577](https://github.com/bcgov/business-ui/pull/577) [`17b25f3`](https://github.com/bcgov/business-ui/commit/17b25f31edf952938dc8f3d8e765f8e88827ed56) Thanks [@deetz99](https://github.com/deetz99)! - Updated dependencies and minimum Node.js requirement.
  
  - **BREAKING**: Requires Node version `>=24.15` and `<25`.
  - Updated Nuxt UI dependency (style resolution changes may affect custom themes).

- [#596](https://github.com/bcgov/business-ui/pull/596) [`0640663`](https://github.com/bcgov/business-ui/commit/0640663c59340987c15ae32abd963ec4b7fa12ec) Thanks [@deetz99](https://github.com/deetz99)! - ManageYourCompany: Remove Company Name NR and Name to Numbered options, leaving only free text edits available. Enforce strict designation matching when validating Legal Name changes.

- [#595](https://github.com/bcgov/business-ui/pull/595) [`7fb9f6d`](https://github.com/bcgov/business-ui/commit/7fb9f6d3649a9ff46c841de3141d8aa4b51aaca2) Thanks [@deetz99](https://github.com/deetz99)! - SubFormWrapper: Add optional `container` prop, defaults to true, set to false to remove the container styling. FormNameTranslation: Set container = false to remove container styling in sub form.

- [#591](https://github.com/bcgov/business-ui/pull/591) [`5c74a4c`](https://github.com/bcgov/business-ui/commit/5c74a4ca286da16412275bc42101690e7b134890) Thanks [@deetz99](https://github.com/deetz99)! - Add DateTimeFormat polyfill to pull in latest TZ data for outdated browsers. Fix toPacificDateTime formatting.

- [#576](https://github.com/bcgov/business-ui/pull/576) [`58cb41d`](https://github.com/bcgov/business-ui/commit/58cb41d84082518b9d2576308ba8c94fd9df5fa7) Thanks [@eve-git](https://github.com/eve-git)! - Align ManageNameTranslations with the manage conventions. Move component to components/Manage/NameTranslations and composable to composables/manage. useManageNameTranslations now only handles tableState, accepts an optional opts.cleanupFn, uses generic subject naming (addSubject, editSubject, removeSubject, undoSubject), updates rows by new.id and uses cloneDeep and isEqualOmit. ManageNameTranslations handles expanded/adding state locally, uses useManageCommon and no longer requires the active-name-translation model. TableNameTranslation sets get-row-id to row.new.id and syncs isEditing from the expanded state.

### Patch Changes

- [#594](https://github.com/bcgov/business-ui/pull/594) [`04af45a`](https://github.com/bcgov/business-ui/commit/04af45a13ba0dc9293596e6e0b8004d123e7b0b2) Thanks [@benjamin-bc-gov](https://github.com/benjamin-bc-gov)! - FormFolio follows the folio design from bcgov/entity#35355 wherever it is used: when the business has a folio on file it offers "Use Default Folio or Reference Number" or "Enter a different number for this transaction only", otherwise the single input stays as before. The section is marked optional, has a "Help with Folio or Reference Numbers" expansion (its content also differs by state and links to the View and Change Business Information page in the edit UI), the section and card texts follow the design for both states, and the folio max length is 30 characters for all filings. The `defaultFolio` prop overrides the value from the business store.

- [#579](https://github.com/bcgov/business-ui/pull/579) [`ac1d23f`](https://github.com/bcgov/business-ui/commit/ac1d23f23d9b961231b1d8d5aafc5bfd8d66d242) Thanks [@benjamin-bc-gov](https://github.com/benjamin-bc-gov)! - Extended `FilingPagePreTaskGuard` type to support async guards (`boolean | Promise<boolean>`) and await the result in `useFilingPage` submit and save handlers.

- [#597](https://github.com/bcgov/business-ui/pull/597) [`7ae5176`](https://github.com/bcgov/business-ui/commit/7ae517698e5d3e11c0ce0ee279121ec5b233766b) Thanks [@JazzarKarim](https://github.com/JazzarKarim)! - useBusinessTombstone: Show "Not Available" for the incorporation/registration date in setPublicDefault when the business has the mainframe migration placeholder founding date (0001-01-01T08:00:00+00:00).

- [#590](https://github.com/bcgov/business-ui/pull/590) [`4733769`](https://github.com/bcgov/business-ui/commit/4733769f7dbc5b414392c43bc7fb7e582c50cafb) Thanks [@benjamin-bc-gov](https://github.com/benjamin-bc-gov)! - Show "Formerly [OLD NAME]" under the new name for NAME_CHANGED parties
  - `getPartyNameColumn`, `getPartyTableColumns`, `TableParty` and `ManageParties` show the previous name in italic below the new name wherever a party's name was changed (Change of Directors, corrections, officer change and any other party table).
  - `showFormerName` defaults to `true`; pass `false` to opt a table out.

- [#581](https://github.com/bcgov/business-ui/pull/581) [`5238c36`](https://github.com/bcgov/business-ui/commit/5238c36026f707f031de318c9b3be87d2caa36b2) Thanks [@benjamin-bc-gov](https://github.com/benjamin-bc-gov)! - Updated jurisdiction display in business ledger and `getJurisdictionLabel` to show only the province/state name for CA and US jurisdictions, removing the country suffix. Fixes bcgov/entity#35269.

- [#588](https://github.com/bcgov/business-ui/pull/588) [`2703597`](https://github.com/bcgov/business-ui/commit/2703597e73b83922a4fa59b6bc0ee66311c01a10) Thanks [@deetz99](https://github.com/deetz99)! - FormAddress: Clear deliveryAddress validation errors when unchecking 'same as' checkbox.

- [#583](https://github.com/bcgov/business-ui/pull/583) [`d3ba740`](https://github.com/bcgov/business-ui/commit/d3ba740d3b8e29919eba36d45b850c9a86dc3979) Thanks [@mruff-aeq](https://github.com/mruff-aeq)! - Add the reviewImportedData filing type, its REVIEW_IMPORTED_DATA_FILING permission mapping and filing name. Address schemas and ManageOffices accept `bcCanadaOnly: 'delivery'` (delivery address only; while 'same as' is checked the BC/Canada errors are raised on the visible mailing inputs), ManageOffices gains a `hideRemove` prop, and BusinessWarning.data types the missing info `officeType` / `partyId` keys.

- [#578](https://github.com/bcgov/business-ui/pull/578) [`c1c8f12`](https://github.com/bcgov/business-ui/commit/c1c8f1205ae1e678a7a2007e76c05ab7c35ef44d) Thanks [@deetz99](https://github.com/deetz99)! - Fix offices draft merging issue.

## 0.27.0

### Minor Changes

- [#564](https://github.com/bcgov/business-ui/pull/564) [`b619c91`](https://github.com/bcgov/business-ui/commit/b619c917e65e4db0186794ea928d1e1173aabaab) Thanks [@eve-git](https://github.com/eve-git)! - FormEffectiveDate - allow custom min and max date boundary messages

- [#567](https://github.com/bcgov/business-ui/pull/567) [`d63f938`](https://github.com/bcgov/business-ui/commit/d63f938efa6d528cb886d84436f7653155b06888) Thanks [@kialj876](https://github.com/kialj876)! - Director-change kit: getDirectorChangeManagePartiesProps, buildChangeOfDirectorsRelationships, syncDirectorChangeFee, getDirectorWarning, and an opt-in legal-name-change confirmation checkbox in the party name form; FormPartyDetails scopes the allow-any-edits escape to added parties.

- [#560](https://github.com/bcgov/business-ui/pull/560) [`b7bcb32`](https://github.com/bcgov/business-ui/commit/b7bcb32484a112bd75c0dfda1c8662b4740d454c) Thanks [@deetz99](https://github.com/deetz99)! - Remove ManageCompanyName and replace with ManageYourCompany. Component, composable and utils all affected. Create jurisdiction list and display value utils. Soften typing on isEqualOmit function.

- [#567](https://github.com/bcgov/business-ui/pull/567) [`d63f938`](https://github.com/bcgov/business-ui/commit/d63f938efa6d528cb886d84436f7653155b06888) Thanks [@kialj876](https://github.com/kialj876)! - Change-of-address foundations: buildChangeOfAddressOffices payload builder and a bcCanadaOnly option on the address schemas (inline validation errors, inputs stay editable).

- [#552](https://github.com/bcgov/business-ui/pull/552) [`3501994`](https://github.com/bcgov/business-ui/commit/3501994da7cc4c2aaf51a5f6df9b52ff92aaf534) Thanks [@deetz99](https://github.com/deetz99)! - ManageAmalgamation - only allow changes by default. Create formatters for amalgamation section and api payload

- [#575](https://github.com/bcgov/business-ui/pull/575) [`954c797`](https://github.com/bcgov/business-ui/commit/954c797ef2461a28f585c089c0df8ba26315d41f) Thanks [@deetz99](https://github.com/deetz99)! - Add fieldOverrides prop and helper composable to ManageYourCompany component to support nested field configs.

- [#546](https://github.com/bcgov/business-ui/pull/546) [`3591917`](https://github.com/bcgov/business-ui/commit/3591917253d6ac44213674eb2cb5b407639d28eb) Thanks [@deetz99](https://github.com/deetz99)! - FormCourtOrderPoaFull document upload - update typing to use and normalize into client type
  
  - add dismiss button to remove errored docs
  - add upload percentage in ui
  - create custom xhr request to return upload progress
  - add upload error text to button aria describedby
  - increase font sizes
  - stop click event propagation from submitting form
  - disable dropzone on touch devices
  - fix thumbnail display
  
  SubFormWrapper - scroll into view on mount

- [#540](https://github.com/bcgov/business-ui/pull/540) [`b34cea2`](https://github.com/bcgov/business-ui/commit/b34cea2de7417b8ac1a6c6302805cbc808502023) Thanks [@eve-git](https://github.com/eve-git)! - Create court order file formatters, add documents to court orders table.

- [#540](https://github.com/bcgov/business-ui/pull/540) [`6c201c7`](https://github.com/bcgov/business-ui/commit/6c201c7bcbc6216cf341d2752077a78c4c65f4fe) Thanks [@eve-git](https://github.com/eve-git)! - Create realtime upload for court order documents section'

- [#551](https://github.com/bcgov/business-ui/pull/551) [`fd8ade4`](https://github.com/bcgov/business-ui/commit/fd8ade4b4748092af2f60e27356ecd377093c43f) Thanks [@eve-git](https://github.com/eve-git)! - Add an `email` column for the party table and track email changes for corrections.
  
  - Added `getEmailColumn` and wired it into `getPartyTableColumns` as the `email` column, used by custodian-of-records sections.
  - Added `'email'` to `TablePartyColumnName`.
  - `useManageParties` now compares party `email` against its original value and emits `ActionType.EMAIL_CHANGED` when it differs, alongside the existing `address`/`name`/`roles` sections.

- [#567](https://github.com/bcgov/business-ui/pull/567) [`d63f938`](https://github.com/bcgov/business-ui/commit/d63f938efa6d528cb886d84436f7653155b06888) Thanks [@kialj876](https://github.com/kialj876)! - New FormConfirmCompletingParty section form + getConfirmCompletingPartySchema: confirmation checkbox with the statutory bullets and completing-party name, with a staff variant exposing an editable legal-name input.

- [#534](https://github.com/bcgov/business-ui/pull/534) [`20092ba`](https://github.com/bcgov/business-ui/commit/20092ba29f5a8202f930a024a4fb1693b23eb3a6) Thanks [@deetz99](https://github.com/deetz99)! - - **ManageCourtOrders**: Added `addDefaultValues` prop to support pre-populating default state when adding a new court order.
  - **FormCourtOrderPoaFull / Schema**: Updated `effectOfOrder` default handling in schema normalization to ensure consistent boolean conversion.
  - **Court Order Formatters**: Added utility functions to normalize court order data between table UI state and backend API payloads.
  - **useManageX Composables**: Added a reactive `hasChanges` computed property across management composables (`useManageCourtOrders`, `useManageOffices`, `useManageShareStructure`, etc.) to track section mutation states.

- [#571](https://github.com/bcgov/business-ui/pull/571) [`9f5865b`](https://github.com/bcgov/business-ui/commit/9f5865b10182581f44debac8225e9a2ebed0138f) Thanks [@kialj876](https://github.com/kialj876)! - getCorpFullDescription takes an optional fallback (returned for an unknown or missing code) and shared fee/modal mock handles in the filing-store test kit.

- [#568](https://github.com/bcgov/business-ui/pull/568) [`dc8c983`](https://github.com/bcgov/business-ui/commit/dc8c983b4b4792ef6b750187c8607292bccac700) Thanks [@eve-git](https://github.com/eve-git)! - Corrections - show "Corrected" badge for email changes.

- [#571](https://github.com/bcgov/business-ui/pull/571) [`9f5865b`](https://github.com/bcgov/business-ui/commit/9f5865b10182581f44debac8225e9a2ebed0138f) Thanks [@kialj876](https://github.com/kialj876)! - Filing condensation: useFiling gains hydratePaymentState and saveOrSubmitFiling, new formatPaymentHeaderApi and applyAuthorizationCertify utils, and a useFilingFormState composable, withPaymentSection schema helpers and the shared COD/COA filing body and FilingDraftState interfaces. Adds the filing store spec, makeFeeMock and createFilingPageHelpers test helpers.

- [#571](https://github.com/bcgov/business-ui/pull/571) [`9f5865b`](https://github.com/bcgov/business-ui/commit/9f5865b10182581f44debac8225e9a2ebed0138f) Thanks [@kialj876](https://github.com/kialj876)! - Filing payload helpers follow the `format<X>Api` convention: `formatFilingPayloadApi` (useFiling), and the standalone `formatPaymentHeaderApi`, `formatCommonFilingDataApi`, `applyAuthorizationCertify` (moved out of useFiling), `formatChangeOfAddressOfficesApi` and `formatChangeOfDirectorsRelationshipsApi`.
  
  useFilingPage swaps its `h1` override for `i18nParams` (named params for the desc/h1/title keys) and a new `logBlockedSubmission` util logs the payload of a blocked Phase 1 submission.
  
  `describeCommonFilingStoreBehaviour` takes a `supportsDrafts` option (default true) - set it false for a file and pay only filing store to skip every draft save/resume/hydration case.

- [#548](https://github.com/bcgov/business-ui/pull/548) [`bceefd6`](https://github.com/bcgov/business-ui/commit/bceefd6017a47d6f79648f8a5a15425c41f2a015) Thanks [@deetz99](https://github.com/deetz99)! - Amalgamation correct statement component. Update SubFormFieldWrapper with orientation prop.

- [#571](https://github.com/bcgov/business-ui/pull/571) [`9f5865b`](https://github.com/bcgov/business-ui/commit/9f5865b10182581f44debac8225e9a2ebed0138f) Thanks [@kialj876](https://github.com/kialj876)! - useFilingPage composable consolidating the filing-page script: the page text/head, the filing navigation and task guards, the save/submit/cancel handlers and the page watcher wiring.

- [#567](https://github.com/bcgov/business-ui/pull/567) [`d63f938`](https://github.com/bcgov/business-ui/commit/d63f938efa6d528cb886d84436f7653155b06888) Thanks [@kialj876](https://github.com/kialj876)! - New FormForeignJurisdiction section form, bare FormForeignJurisdictionField, and getForeignJurisdictionSchema (combined jurisdiction menu, empty region = null); correction filing jurisdiction menus (Amalgamation Correct, Your Company) now use the shared field; amalgamation table jurisdiction column uses getJurisdictionLabel.

- [#537](https://github.com/bcgov/business-ui/pull/537) [`6015887`](https://github.com/bcgov/business-ui/commit/601588750d0802a7f39cdd3e72439a5be37b51a6) Thanks [@eve-git](https://github.com/eve-git)! - Update Effective Date to use the shared Date Picker component from the Connect Nuxt base layer

- [#567](https://github.com/bcgov/business-ui/pull/567) [`d63f938`](https://github.com/bcgov/business-ui/commit/d63f938efa6d528cb886d84436f7653155b06888) Thanks [@kialj876](https://github.com/kialj876)! - Add optional as-of-date (`date` query) support to the parties and addresses fetches (getAddresses, getBusinessParties, getBusinessAddresses, initFiling).

- [#556](https://github.com/bcgov/business-ui/pull/556) [`68946bf`](https://github.com/bcgov/business-ui/commit/68946bf1e68efde07cc80fe6875604e15e42c261) Thanks [@deetz99](https://github.com/deetz99)! - Start refactor of 'Manage' functionality, allow ID in addresses to support Corrections offices changes, fix relationship formatting.

- [#550](https://github.com/bcgov/business-ui/pull/550) [`d4f2168`](https://github.com/bcgov/business-ui/commit/d4f21683d2f2b341363ede37572af04b8e891a40) Thanks [@deetz99](https://github.com/deetz99)! - Create ManageAmalgamation component and composable

- [#565](https://github.com/bcgov/business-ui/pull/565) [`fdbc7d6`](https://github.com/bcgov/business-ui/commit/fdbc7d6bbe3c57d7781092bb05027b4e74976685) Thanks [@deetz99](https://github.com/deetz99)! - Update all dependencies.

- [#573](https://github.com/bcgov/business-ui/pull/573) [`a1f2fa4`](https://github.com/bcgov/business-ui/commit/a1f2fa463bc2ebf0f5c553f9d55a7e8360e9a744) Thanks [@deetz99](https://github.com/deetz99)! - Remove Alias interface and replace with NameTranslation. Add cloneDeep to auto imports. Create name translation formatter utils'. Replace formatter structuredClone's with cloneDeep. Organize formatters directory.

- [#553](https://github.com/bcgov/business-ui/pull/553) [`f98e0c6`](https://github.com/bcgov/business-ui/commit/f98e0c64e171acfe7cd3c8ea1cf9afeb31027d4b) Thanks [@deetz99](https://github.com/deetz99)! - FormCourtOrderPoaFull - Allow download of all uploaded files, validate pdf letter size and encryption, increase doc query cache stale time, remove hard delete of newly added files unless during the same form session, fix equality check on change, add correct filing name to table'

- [#557](https://github.com/bcgov/business-ui/pull/557) [`9204bb7`](https://github.com/bcgov/business-ui/commit/9204bb74c53239a4d2df731e09cba72a53635065) Thanks [@eve-git](https://github.com/eve-git)! - ManageParties — support ceased directors in the manage component.

- [#540](https://github.com/bcgov/business-ui/pull/540) [`d78fb98`](https://github.com/bcgov/business-ui/commit/d78fb9834ad6531dc5534a1cc32f6dd5d62f37f0) Thanks [@eve-git](https://github.com/eve-git)! - **PartyDetails**: Added an Email Address section, shown and required automatically for parties holding a role configured in `ROLE_ADDITIONAL_FIELDS` (currently Director), mirroring the existing effective-date-by-role pattern.
  
  - Added `FormPartyEmail` component and `getPartyEmailSchema` (required/max-254-chars/valid-format validation, in that priority order).
  - Added `PartySchema.email` and wired it through `formatPartyUi`/`formatRelationshipUi`/`formatRelationshipApi`.
  - Added `ManageAllowedAction.EMAIL_CHANGE`.
  - Consolidated the per-role additional-field config (`ROLES_REQUIRING_EFFECTIVE_DATE`) and the new email rules into a single `ROLE_ADDITIONAL_FIELDS` map with independent `showEmail`/`requireEmail`/`effectiveDate` flags per role.

- [#547](https://github.com/bcgov/business-ui/pull/547) [`4af0baa`](https://github.com/bcgov/business-ui/commit/4af0baa6012c34d1f4a34eef50ea386758b07b5b) Thanks [@deetz99](https://github.com/deetz99)! - Amalgamation correct schema and sub form. Business extended query, service wrapper and types.

### Patch Changes

- [#562](https://github.com/bcgov/business-ui/pull/562) [`a6348c5`](https://github.com/bcgov/business-ui/commit/a6348c5256e25830ea7e842262592f36f55e879a) Thanks [@eve-git](https://github.com/eve-git)! - FormEffectiveDateRange - show the date format hint once below both date fields, with each field showing only its own error message

- [#555](https://github.com/bcgov/business-ui/pull/555) [`629ea36`](https://github.com/bcgov/business-ui/commit/629ea36f209fa309040e247e1b6b483a533638a2) Thanks [@kialj876](https://github.com/kialj876)! - Court Order component updates to support stand alone court order filing

- [#544](https://github.com/bcgov/business-ui/pull/544) [`332461e`](https://github.com/bcgov/business-ui/commit/332461edd2efb9b9fd1cf0f8dc49f995a2c619e0) Thanks [@kialj876](https://github.com/kialj876)! - Chore: update sbc-connect/nuxt-pay, consume login description tweak

- [#554](https://github.com/bcgov/business-ui/pull/554) [`8899d0c`](https://github.com/bcgov/business-ui/commit/8899d0cf42344b7f209fda248abf52c2ea6e6cc5) Thanks [@eve-git](https://github.com/eve-git)! - ManageShareStructure - show the resolution/court order date input in correction filings any time collection is enabled, not only when share classes were changed in the current session.

- [#540](https://github.com/bcgov/business-ui/pull/540) [`16bc2b9`](https://github.com/bcgov/business-ui/commit/16bc2b9b0b1ad6d2da35d0f1379325249364bcaa) Thanks [@eve-git](https://github.com/eve-git)! - Fixed an issue where a new party could retain the previous party’s effective date because the role state was being reused and mutated.

- [#540](https://github.com/bcgov/business-ui/pull/540) [`5e14cc6`](https://github.com/bcgov/business-ui/commit/5e14cc6e9892ceb3bc5329d76e8006d2f823c4f9) Thanks [@eve-git](https://github.com/eve-git)! - Replace the ConnectInputDate component used for the Delay of Dissolution date with ConnectInputDatePicker.

- [#569](https://github.com/bcgov/business-ui/pull/569) [`aed242b`](https://github.com/bcgov/business-ui/commit/aed242bf3fb33b358eec6be18d6067b76939aa31) Thanks [@deetz99](https://github.com/deetz99)! - Create formatShareClassesSection util, remove now obsolete formatShareClassesUi util.

- [#540](https://github.com/bcgov/business-ui/pull/540) [`b52089d`](https://github.com/bcgov/business-ui/commit/b52089de0a5bd127a9528896829a42bc09ade8cb) Thanks [@eve-git](https://github.com/eve-git)! - Upgrade @sbc-connect/nuxt-pay to fix Safari date picker tab navigation issue.

## 0.26.0

### Minor Changes

- [#523](https://github.com/bcgov/business-ui/pull/523) [`843d384`](https://github.com/bcgov/business-ui/commit/843d3849d063389a43b590247275c9ffb6dfe3b0) Thanks [@eve-git](https://github.com/eve-git)! - Improve effective date input behavior and accessibility based on UX review.

### Patch Changes

- [#529](https://github.com/bcgov/business-ui/pull/529) [`0300b39`](https://github.com/bcgov/business-ui/commit/0300b390f84e9be2c8c7e16486c2240195c71703) Thanks [@mruff-aeq](https://github.com/mruff-aeq)! - Allow lower case letter in staff payment DAT number and upper case it when submitting.

## 0.25.0

### Minor Changes

- [#526](https://github.com/bcgov/business-ui/pull/526) [`37b0336`](https://github.com/bcgov/business-ui/commit/37b0336ef20d95bb6c3033362f7f8e3b448b3d78) Thanks [@deetz99](https://github.com/deetz99)! - ### Components

  - **New** - `TableCourtOrder` table component and column utilities
  - **New** - `ManageCourtOrders` feature component

  ### Composables

  - `useManageCourtOrders`
    - Table state management
    - Methods for add, edit, remove, and undo actions

  ### Schemas & Models

  - Update court order Zod schemas to align with JSON schema and form models

  ### Services

  - Add court orders query hook, service abstraction, and API interface

  ### Utils & i18n

  - Add `isEqualOmit` object comparison utility
  - Add court order i18n translation keys

- [#517](https://github.com/bcgov/business-ui/pull/517) [`d061d55`](https://github.com/bcgov/business-ui/commit/d061d55c75a28c38d4a1abc0c10726e52e07fa54) Thanks [@deetz99](https://github.com/deetz99)! - ### Components

  - **New** - Resolution date sub form
  - **New** - HelpExpansion
  - **New** - SubFormFieldWrapper
  - `ManageShareStructure` - Add resolution date components and methods
  - `BusinessTable` - Add `hideTableHeader` and `trDividerFullWidth` props

  ### Composables

  - `useManageShareStructure`
    - Rename `tableState` ref -> `shareClasses`
    - Add `resolutionDates` ref
    - Add resolution date methods

  ### Utils

  - Add resolution table columns configurations
  - Add resolution date Zod validation schema

  ### Services

  - Add resolutions query hook, query options, and API service methods

- [#519](https://github.com/bcgov/business-ui/pull/519) [`39f5948`](https://github.com/bcgov/business-ui/commit/39f59482f49a980ea138447f7732a56c717d6233) Thanks [@deetz99](https://github.com/deetz99)! - Minor styling updates in ShareStructure and Business table components. Resolution date formatters'

- [#518](https://github.com/bcgov/business-ui/pull/518) [`e250207`](https://github.com/bcgov/business-ui/commit/e2502073edfea0c8c98ee9420400bc8ad1074dec) Thanks [@eve-git](https://github.com/eve-git)! - Create an effective date component and add it to directors.

- [#513](https://github.com/bcgov/business-ui/pull/513) [`5124bf6`](https://github.com/bcgov/business-ui/commit/5124bf6045d1de97c809ea6a60173134995ed588) Thanks [@deetz99](https://github.com/deetz99)! - Fix type errors around share class formatters. Update Nuxt to latest. Update connect-pay to pull in ts fixes.

- [#520](https://github.com/bcgov/business-ui/pull/520) [`13f39b9`](https://github.com/bcgov/business-ui/commit/13f39b9fc61c82adcc4fc9e5b3dfd875d650b8dd) Thanks [@deetz99](https://github.com/deetz99)! - Create component for correcting a court order filing, update schema to support form component, create service method to post document.

- [#521](https://github.com/bcgov/business-ui/pull/521) [`b4b40b5`](https://github.com/bcgov/business-ui/commit/b4b40b579d401e332c2652794038e1027c46e8e0) Thanks [@eve-git](https://github.com/eve-git)! - Support Configurable Effective Dates by Role

- [#524](https://github.com/bcgov/business-ui/pull/524) [`ae7f2b0`](https://github.com/bcgov/business-ui/commit/ae7f2b0b574b159604649bf39126a51be1778830) Thanks [@deetz99](https://github.com/deetz99)! - Add badgeOrientation prop to TableColumnIdentity component. Fix cell alignment and make badges horizontal in ResolutionDate table.

- [#527](https://github.com/bcgov/business-ui/pull/527) [`be0f76e`](https://github.com/bcgov/business-ui/commit/be0f76e51cefb7e6e76e54af06889d9feaf94b13) Thanks [@mruff-aeq](https://github.com/mruff-aeq)! - ### Composables

  - **New** - useBusinessStateReason: historical state reason text (amalgamation, dissolution, continuation out, put back off) with tombstone integration

  ### Services

  - getFiling / filing query / keys.filing: added `publicData` flag (fetches `?public=true` view of a filing; query key now ends with `{ publicData }`)

  ### Interfaces

  - BusinessDataPublic: added amalgamatedInto and stateFiling fields
  - **New** - FilingGetByIdPublicResponse, PublicStateFilingBody, BusinessAmalgamatedInto

## 0.24.0

### Minor Changes

- [#514](https://github.com/bcgov/business-ui/pull/514) [`6e117b3`](https://github.com/bcgov/business-ui/commit/6e117b3f111d190e0712943e781d6f9d075932c2) Thanks [@mruff-aeq](https://github.com/mruff-aeq)! - Show comments that are part of a filing in their own Filing Detail section in the business ledger, separate from staff detail comments and excluded from the Details count.

- [#511](https://github.com/bcgov/business-ui/pull/511) [`d0b514f`](https://github.com/bcgov/business-ui/commit/d0b514f384d45782852892f66b749745bbb6f693) Thanks [@deetz99](https://github.com/deetz99)! - BREAKING CHANGE: remove useDocumentRecordServiceApi and replace with useDrsService. Fix: Several type errors and missing interfaces.

- [#510](https://github.com/bcgov/business-ui/pull/510) [`03c57c2`](https://github.com/bcgov/business-ui/commit/03c57c224bdc71a054bc7352bf33709de12244c2) Thanks [@vysakh-menon-aot](https://github.com/vysakh-menon-aot)! - exclude isEditing from comparison in share structure

## 0.23.0

### Minor Changes

- [#508](https://github.com/bcgov/business-ui/pull/508) [`381f03b`](https://github.com/bcgov/business-ui/commit/381f03b7be813427a30bad5f4974bbc14e0c5e4e) Thanks [@deetz99](https://github.com/deetz99)! - Create useIsStaff composable, add staff breadcrumbs to useFilingNavigation composable.

- [#506](https://github.com/bcgov/business-ui/pull/506) [`820e46e`](https://github.com/bcgov/business-ui/commit/820e46e7e0284db4237c8552fc437b16daaca668) Thanks [@vysakh-menon-aot](https://github.com/vysakh-menon-aot)! - Generate a new UUID for any share class with a null id as part of the draft filings formatter.

## 0.22.0

### Minor Changes

- [#489](https://github.com/bcgov/business-ui/pull/489) [`b8efd28`](https://github.com/bcgov/business-ui/commit/b8efd28bcd143bb3c990f5e9697d6ff0f0c1b47c) Thanks [@vysakh-menon-aot](https://github.com/vysakh-menon-aot)! - - Update responsive breakpoints for SubForm Wrapper

  - Add support for hiding actions in `correct-readonly` variant in ManageNameTranslations and ManageOffices
  - Add prop to optionally hide empty text in business tables

- [#495](https://github.com/bcgov/business-ui/pull/495) [`eb37022`](https://github.com/bcgov/business-ui/commit/eb3702223e84436eee6ada31fd68f6d06716c137) Thanks [@deetz99](https://github.com/deetz99)! - Update connect-pay dependency.

- [#492](https://github.com/bcgov/business-ui/pull/492) [`f846072`](https://github.com/bcgov/business-ui/commit/f846072b8beb442742e5ccf1418d31cb5f4b35f2) Thanks [@deetz99](https://github.com/deetz99)! - Update connect-pay dependency.

- [#493](https://github.com/bcgov/business-ui/pull/493) [`7502da0`](https://github.com/bcgov/business-ui/commit/7502da07a1cd436da50f114431a1edf21e4cf9a7) Thanks [@deetz99](https://github.com/deetz99)! - Update connect-pay dependency.

- [#490](https://github.com/bcgov/business-ui/pull/490) [`b490fd5`](https://github.com/bcgov/business-ui/commit/b490fd564813d8d6858bf60569f975ef76c239db) Thanks [@vysakh-menon-aot](https://github.com/vysakh-menon-aot)! - update spacing in manage company name component

- [#482](https://github.com/bcgov/business-ui/pull/482) [`4ea6d87`](https://github.com/bcgov/business-ui/commit/4ea6d87f0a116be6f2131ccadbabcddf56be40e4) Thanks [@vysakh-menon-aot](https://github.com/vysakh-menon-aot)! - UX feedback updates for the correction filing flow

  - Added cross-section `preventActions` + `actionPreventedSignal` props to `ManageParties`, `ManageOffices`, `ManageShareStructure`, `ManageNameTranslations`, and `ManageCompanyName` so that opening a sub-form in any one section blocks edits in all other sections
  - Each manage component now emits `action-prevented` and propagates it up to the correction step, which increments a shared signal to trigger the correct inline alert in the active section
  - Fixed `setActiveFormAlert` in all manage components to only fire when the component's own sub-form is open, preventing false alerts on sibling sections
  - Wrapped the company name display and edit area in a `pointerdown`/`keydown` listener that clears stale button-control and filing alerts before a new interaction
  - Passed `variant` and `subject` props through to `FormBusinessName` inside `ManageCompanyName`, and aligned the dropdown menu to `end` to fix overflow clipping
  - Refactored `FormBusinessName` template to use `SubFormWrapper` (replacing the manual Cancel/Done button row), making the form header and action buttons consistent with other sub-forms
  - Increased sub-form header font size to `text-lg` and reduced the task-guard alert text to `text-sm` in `SubFormWrapper` for better visual hierarchy
  - Fixed the table row separator in `TableBusiness` to hide on expanded rows (`data-[expanded=true]:after:hidden`), removing the double-border when a sub-form is open
  - Adjusted name translation table column padding (`pl-0 pr-2` for name, `pl-2 pr-0` for actions) to tighten the layout
  - Bumped `@sbc-connect/nuxt-pay` to `0.4.0` (pulls in `nuxt-auth@0.11.1`, `nuxt-base@0.10.0`, `nuxt-forms@0.7.5`)

- [#486](https://github.com/bcgov/business-ui/pull/486) [`b89a2c3`](https://github.com/bcgov/business-ui/commit/b89a2c3d4f2f08e1fe48527f764e622b9a91ac7f) Thanks [@eve-git](https://github.com/eve-git)! - Update Certify and Authentication components

### Patch Changes

- [#500](https://github.com/bcgov/business-ui/pull/500) [`c45d70a`](https://github.com/bcgov/business-ui/commit/c45d70abda27c7d80a467bb15efb2c76b2087ea2) Thanks [@mruff-aeq](https://github.com/mruff-aeq)! - Update completed Continuation Out text to state the corporation is no longer a company in British Columbia under the Business Corporations Act.

- [#502](https://github.com/bcgov/business-ui/pull/502) [`ffa3656`](https://github.com/bcgov/business-ui/commit/ffa36560f63e8158ae79a366443b581d89ee4acd) Thanks [@deetz99](https://github.com/deetz99)! - Update connect-pay dependency

## 0.21.1

### Patch Changes

- [#483](https://github.com/bcgov/business-ui/pull/483) [`06d2bbe`](https://github.com/bcgov/business-ui/commit/06d2bbe481a20e662c8c957eacdab7dfd6ca183b) Thanks [@eve-git](https://github.com/eve-git)! - Prevent dissolution alerts from displaying for businesses in liquidation

## 0.21.0

### Minor Changes

- [#478](https://github.com/bcgov/business-ui/pull/478) [`3790a14`](https://github.com/bcgov/business-ui/commit/3790a14a3b89bc8cb082c048829d135a34a932fc) Thanks [@eve-git](https://github.com/eve-git)! - Update contact text from "contact BC Registries staff" to "contact BC Registry Services"

## 0.20.0

### Minor Changes

- [#473](https://github.com/bcgov/business-ui/pull/473) [`a85a867`](https://github.com/bcgov/business-ui/commit/a85a867cd8e83b7e2c5371ba4629a1c014efda15) Thanks [@deetz99](https://github.com/deetz99)! - Organize types for all 'Manage' components and simplify readonly props

- [#469](https://github.com/bcgov/business-ui/pull/469) [`27413b6`](https://github.com/bcgov/business-ui/commit/27413b6e7bd176e388999204cc94e62db58cc6c5) Thanks [@deetz99](https://github.com/deetz99)! - Update ManageCompanyName and ManageNameTranslations to latest design.

- [#474](https://github.com/bcgov/business-ui/pull/474) [`00ffd21`](https://github.com/bcgov/business-ui/commit/00ffd219d263d3d6a737a550733e53223a4c8c42) Thanks [@vysakh-menon-aot](https://github.com/vysakh-menon-aot)! - Switch LD dependency to js-client-sdk

## 0.19.0

### Minor Changes

- [#442](https://github.com/bcgov/business-ui/pull/442) [`bd7772c`](https://github.com/bcgov/business-ui/commit/bd7772cad577b1797639b0063b34177704104ab4) Thanks [@deetz99](https://github.com/deetz99)! - BREAKING CHANGES: Remove useBusinessApi composable, createFilingPayload now comes from useFiling while all api requests are now inside useBusinessService. Replaced all implementations of useBusinessApi with useBusinessService.

- [#459](https://github.com/bcgov/business-ui/pull/459) [`07fa292`](https://github.com/bcgov/business-ui/commit/07fa292083f9703ed6de3acb241aedf4bbbd6c33) Thanks [@eve-git](https://github.com/eve-git)! - Add name translations section to ManageCompanyName component; introduces ManageNameTranslations embedded manager with add/edit/remove support, accessible form fieldset labelling, readonly propagation via allowed-actions, and related i18n keys

- [#455](https://github.com/bcgov/business-ui/pull/455) [`323a7e2`](https://github.com/bcgov/business-ui/commit/323a7e2685439a6f7dcb658a01ffe3ebe7139c01) Thanks [@deetz99](https://github.com/deetz99)! - Share structure/class/series forms:

  - fix invalid currency alert display
  - remove series name global unique validation
  - add modal preventing creating a new series under a class with an invalid currency
  - add id into payload formatter for api validations

- [#437](https://github.com/bcgov/business-ui/pull/437) [`b2c6d1a`](https://github.com/bcgov/business-ui/commit/b2c6d1ad8f7854caec823991b177972eecf1ab41) Thanks [@eve-git](https://github.com/eve-git)! - Allow forms to open in tables when starting with invalid schema data

- [#447](https://github.com/bcgov/business-ui/pull/447) [`3588092`](https://github.com/bcgov/business-ui/commit/3588092de90108c419405b4652ff9200b80b1cc5) Thanks [@deetz99](https://github.com/deetz99)! - Name Translation components (manage/table): Fix incorrect component name, hide empty table header

- [#467](https://github.com/bcgov/business-ui/pull/467) [`489e535`](https://github.com/bcgov/business-ui/commit/489e535e337a40cb3935714c11e7f4362ba39d10) Thanks [@eve-git](https://github.com/eve-git)! - Add Liquidation Alert

- [#454](https://github.com/bcgov/business-ui/pull/454) [`92e4237`](https://github.com/bcgov/business-ui/commit/92e4237b5736bfc5c5b2fc6d248cc385f367738c) Thanks [@deetz99](https://github.com/deetz99)! - ManageCompanyName component

- [#445](https://github.com/bcgov/business-ui/pull/445) [`5f679fd`](https://github.com/bcgov/business-ui/commit/5f679fde5826fd8fbdf462f903f3812a888a9a2b) Thanks [@kialj876](https://github.com/kialj876)! - FormBusinessName: Component for editing/correcting a Businesses name. FormNameRequestNumber component: Update validation to be triggered as part of the zod refine logic to prevent premature submissions.

- [#429](https://github.com/bcgov/business-ui/pull/429) [`a34acaa`](https://github.com/bcgov/business-ui/commit/a34acaaea09a088cea98806d17fa242d2905807f) Thanks [@cameron-eyds](https://github.com/cameron-eyds)! - Styling and validation updates to Detail and Certify; Creates Completing Party component

- [#466](https://github.com/bcgov/business-ui/pull/466) [`8700a1f`](https://github.com/bcgov/business-ui/commit/8700a1fd162901c9f52aaf893a9cf2df0524a7ac) Thanks [@deetz99](https://github.com/deetz99)! - TableBusiness/TableParties/TableOffices: Add alert config.

  ManageParties: Add alert config.

  ManageOffices: Add alert config, implement new prop structure for FormOfficeDetails.

  FormOfficeDetails: Implemented SubFormWrapper.

- [#468](https://github.com/bcgov/business-ui/pull/468) [`39a8df2`](https://github.com/bcgov/business-ui/commit/39a8df260708618ac5e3c839234352a3acb68418) Thanks [@deetz99](https://github.com/deetz99)! - ManageShareStructure, FormShareClass and FormShareSeries update props/layout.

  Add body-top slot to base BusinessTable component to show "No items" text when all items have been removed.

- [#462](https://github.com/bcgov/business-ui/pull/462) [`f1d665f`](https://github.com/bcgov/business-ui/commit/f1d665ff1390762409b357f44c4fa641ecc5225d) Thanks [@deetz99](https://github.com/deetz99)! - ManageParties: Moved the "Add Party" button and "Adding Party" form location; Restructured container html and added props to support section titles, descriptions, and extended props for PartyDetails.

  PartyDetails: Implemented SubFormWrapper and updated dividers.

  FormAddress: Updated dividers.

  Types: FormVariant and ManageVariant.

  TableColumnActions: Changed removed action label to "Delete" for existing rows and "Remove" for newly added rows.

  Table column utils: Changed "Deleted" opacity from 50% to 40%.

- [#435](https://github.com/bcgov/business-ui/pull/435) [`5c210a7`](https://github.com/bcgov/business-ui/commit/5c210a7d0e2dcf2acd6ff0b5586b1727998ac7d6) Thanks [@deetz99](https://github.com/deetz99)! - ManageShareStructure sub components, composable and utilities: Handle currency `OTHER` and currencyAdditional properties. getCurrencyList: return hard coded currency list of { code: string, name: string } objects.

- [#456](https://github.com/bcgov/business-ui/pull/456) [`ecab0dd`](https://github.com/bcgov/business-ui/commit/ecab0dd6042bbed3dd8beaf96dc6ce0608dfef70) Thanks [@deetz99](https://github.com/deetz99)! - Create SubFormWrapper component

- [#446](https://github.com/bcgov/business-ui/pull/446) [`3e3e689`](https://github.com/bcgov/business-ui/commit/3e3e68922e0afc6e64500c084953c0945717d981) Thanks [@eve-git](https://github.com/eve-git)! - Create Name Translation component

### Patch Changes

- [#440](https://github.com/bcgov/business-ui/pull/440) [`e7e9cbd`](https://github.com/bcgov/business-ui/commit/e7e9cbd4f3ffa19082822d3e45acf9513c24713e) Thanks [@deetz99](https://github.com/deetz99)! - Fix incorrect validation message when setting max shares in share class form to less than total of all series combined

- [#452](https://github.com/bcgov/business-ui/pull/452) [`f8b791e`](https://github.com/bcgov/business-ui/commit/f8b791eb41abdb83b4b715d6811c30f6231ee5fe) Thanks [@deetz99](https://github.com/deetz99)! - Update connect-pay dep

- [#438](https://github.com/bcgov/business-ui/pull/438) [`d67bc42`](https://github.com/bcgov/business-ui/commit/d67bc421d5d91417b403b870dd4d64ab24df8127) Thanks [@kialj876](https://github.com/kialj876)! - Added Name Request Number component

## 0.18.0

### Minor Changes

- [#422](https://github.com/bcgov/business-ui/pull/422) [`7dc0aec`](https://github.com/bcgov/business-ui/commit/7dc0aec1696a953d9ecf6034fa286a781934871a) Thanks [@eve-git](https://github.com/eve-git)! - Adds a reusable “Ledger Detail” form component and validation schema to the base layer

- [#432](https://github.com/bcgov/business-ui/pull/432) [`656cddf`](https://github.com/bcgov/business-ui/commit/656cddff391b6faf8034d794ce69789b5d619400) Thanks [@eve-git](https://github.com/eve-git)! - Update the nuxt-pay version to incorporate the latest connect-nuxt address form changes, resolving the issue where postal code was not optional for certain countries.

- [#423](https://github.com/bcgov/business-ui/pull/423) [`c6a037a`](https://github.com/bcgov/business-ui/commit/c6a037ac491e2c549dfcbe47b78c88d02ce36b51) Thanks [@deetz99](https://github.com/deetz99)! - <br>

  - move court order poa error line to card body
  - party details form - change fieldset label to 'Legal Name'
  - change all 'add' icons to be plus symbol only
  - ManageX components table padding updates
  - Create StaffPaymentFieldset component
  - StaffPayment hide no option error text prop
  - fix mailing/delivery address displaying in the wrong column
  - revert party edits so edited rows stay in place (new rows still go to the top)
  - bold preferred name label and remove uppercase for preferredname value
  - change last name required validation text
  - capitalize 'ID' in 'Document ID' label
  - update connect pay dep

- [#421](https://github.com/bcgov/business-ui/pull/421) [`547653e`](https://github.com/bcgov/business-ui/commit/547653e8d7f7a25d209086a335440477261b4de5) Thanks [@cameron-eyds](https://github.com/cameron-eyds)! - Component refactors to support dynamic labels for corrections

### Patch Changes

- [#426](https://github.com/bcgov/business-ui/pull/426) [`7d7c784`](https://github.com/bcgov/business-ui/commit/7d7c78454a476d185509a70a77963eeea3e20b20) Thanks [@deetz99](https://github.com/deetz99)! - Add 'Please Complete Required Information' and 'Change Address' i18n translations

- [#419](https://github.com/bcgov/business-ui/pull/419) [`f9bf892`](https://github.com/bcgov/business-ui/commit/f9bf892ef88a19d64b728406e8c62df8fd3c8465) Thanks [@kialj876](https://github.com/kialj876)! - Minor party role mapping update

- [#433](https://github.com/bcgov/business-ui/pull/433) [`4b8ead1`](https://github.com/bcgov/business-ui/commit/4b8ead12212830243392f301d89cb0f557c85d10) Thanks [@deetz99](https://github.com/deetz99)! - useManageParties composable: newly added parties to end of list instead of beginning

- [#424](https://github.com/bcgov/business-ui/pull/424) [`255bc10`](https://github.com/bcgov/business-ui/commit/255bc1089792aabb5b617a593cd12326e1a8a2d2) Thanks [@kialj876](https://github.com/kialj876)! - Added inLiquidation to business typing, minor updates to mocking

- [#431](https://github.com/bcgov/business-ui/pull/431) [`9acbe37`](https://github.com/bcgov/business-ui/commit/9acbe3733faa6203e124097be963bda8420228c4) Thanks [@deetz99](https://github.com/deetz99)! - Remove bold font styling from Party table Preferred Name value

## 0.17.1

### Patch Changes

- [#417](https://github.com/bcgov/business-ui/pull/417) [`07701e7`](https://github.com/bcgov/business-ui/commit/07701e714c0b784081334fc2ed5c46cd784b04ca) Thanks [@deetz99](https://github.com/deetz99)! - Update connect-pay dep

## 0.17.0

### Minor Changes

- [#415](https://github.com/bcgov/business-ui/pull/415) [`12b83c3`](https://github.com/bcgov/business-ui/commit/12b83c36e2567bfe67ff2dfbffde786d11ddb665) Thanks [@deetz99](https://github.com/deetz99)! - PartyTable and OfficesTable: reorder columns mailing then delivery address, fix overflow text in table cells not wrapping.

## 0.16.0

### Minor Changes

- [#412](https://github.com/bcgov/business-ui/pull/412) [`d8bfe3a`](https://github.com/bcgov/business-ui/commit/d8bfe3a900a631f88ec5b6b371261b708a8c3246) Thanks [@deetz99](https://github.com/deetz99)! - Update connect-pay version, update all sub form components padding and styling.

## 0.15.0

### Minor Changes

- [#408](https://github.com/bcgov/business-ui/pull/408) [`76966ed`](https://github.com/bcgov/business-ui/commit/76966ed43f8fb03cfcc25453c5e168ba5d0acf26) Thanks [@cameron-eyds](https://github.com/cameron-eyds)! - Updated breadcrumbs and routing

- [#409](https://github.com/bcgov/business-ui/pull/409) [`5ca47a0`](https://github.com/bcgov/business-ui/commit/5ca47a06558fb8a2ed1f65122fa5658f1cdfb876) Thanks [@deetz99](https://github.com/deetz99)! - ManageOffices: add office functionality, useBusinessAddresses: api address to table state formatters, useFiling: return table formatted offices instead of raw response, useFilingPageWatcher: make buttons nullable to exclude in button control

### Patch Changes

- [#410](https://github.com/bcgov/business-ui/pull/410) [`1fc4b25`](https://github.com/bcgov/business-ui/commit/1fc4b25aa995bbb764afb9776923c66d4e60ae50) Thanks [@kialj876](https://github.com/kialj876)! - small party mapping updates, party table role col width reduced

## 0.14.2

### Patch Changes

- [#406](https://github.com/bcgov/business-ui/pull/406) [`1b0c755`](https://github.com/bcgov/business-ui/commit/1b0c755ce7bf5e6b4de376297c208a540c3b6c87) Thanks [@kialj876](https://github.com/kialj876)! - Update connect layer dependency for account flow updates

## 0.14.1

### Patch Changes

- [#404](https://github.com/bcgov/business-ui/pull/404) [`fff181d`](https://github.com/bcgov/business-ui/commit/fff181dc81927cbd22f883f44865f8f4aa8eb82b) Thanks [@kialj876](https://github.com/kialj876)! - Minor business alert copy update

## 0.14.0

### Minor Changes

- [#401](https://github.com/bcgov/business-ui/pull/401) [`2af84d3`](https://github.com/bcgov/business-ui/commit/2af84d37940c1d9bb9ecd8c5a65d246ffee3967a) Thanks [@deetz99](https://github.com/deetz99)! - Update getShareSeriesSchema to error when maxNumberOfShares === 0, validate series names against all existing series in share structure.

## 0.13.0

### Minor Changes

- [#400](https://github.com/bcgov/business-ui/pull/400) [`5981ee1`](https://github.com/bcgov/business-ui/commit/5981ee1eaf486f394e04392767d9a52662d3b596) Thanks [@deetz99](https://github.com/deetz99)! - Update connect-pay dep to latest version.

- [#398](https://github.com/bcgov/business-ui/pull/398) [`b23621f`](https://github.com/bcgov/business-ui/commit/b23621f71bdc64f0e11d5adf286e42051f25a1c2) Thanks [@deetz99](https://github.com/deetz99)! - maxlength and number modifier on FormShareClass and FormShareSeries, add useFilingAlerts and attach in ManageShareStructure, nextStep, previousStep and scroll to top in useFilingPageWatcher, digit accuracy in formatCurrency, default checkbox styling in app config, formatOfficeApi util

## 0.12.1

### Patch Changes

- [#395](https://github.com/bcgov/business-ui/pull/395) [`4582c8e`](https://github.com/bcgov/business-ui/commit/4582c8e2cff401af0008943be7abe82f05ed6d6f) Thanks [@deetz99](https://github.com/deetz99)! - Fix tailwind reference in FormShareSeries style block

## 0.12.0

### Minor Changes

- [#392](https://github.com/bcgov/business-ui/pull/392) [`1cee6b8`](https://github.com/bcgov/business-ui/commit/1cee6b88c3a2ad9033bb8aaf77de8ed4138cfd65) Thanks [@deetz99](https://github.com/deetz99)! - ManageShareStructure component, composable and FormShareClass, FormShareSeries child components and validations

### Patch Changes

- [#391](https://github.com/bcgov/business-ui/pull/391) [`717856e`](https://github.com/bcgov/business-ui/commit/717856eaedbd4826a82690f7257126859110e56d) Thanks [@kialj876](https://github.com/kialj876)! - Updated manage parties table to support preferred name and role selection

- [#394](https://github.com/bcgov/business-ui/pull/394) [`252925d`](https://github.com/bcgov/business-ui/commit/252925d4cddfaef16cf80eeb0daf87278c419ace) Thanks [@deetz99](https://github.com/deetz99)! - \n

  **Components**

  - FormPreExistingCompanyProvisions: Set label styling to 16px
  - ManageShareStructure: add readonly prop to hide actions

  **Interfaces**

  - ShareClass: align with api definition for response type

  **Services**

  - getShareClasses: Query, query key and services wrapper

  **Utils**

  - formatShareClassesUi: format shareClasses response to match table shape

## 0.11.1

### Patch Changes

- [#388](https://github.com/bcgov/business-ui/pull/388) [`5fddcd3`](https://github.com/bcgov/business-ui/commit/5fddcd3ad7f69ef0ed722171a0b9269c29e31493) Thanks [@kialj876](https://github.com/kialj876)! - Business Alerts update to show dissolution content text based on reason

## 0.11.0

### Minor Changes

- [#381](https://github.com/bcgov/business-ui/pull/381) [`c3fdc94`](https://github.com/bcgov/business-ui/commit/c3fdc94397cfaee513043e0e0c86f5312dbbb175) Thanks [@deetz99](https://github.com/deetz99)! - Create getEffectiveDatesColumn util, update getPartyTableColumns to return custom column ordering/selection. Add optional prop to TableParty and ManageParties components to configure what columns are displayed.

## 0.10.1

### Patch Changes

- [#382](https://github.com/bcgov/business-ui/pull/382) [`d9d74bd`](https://github.com/bcgov/business-ui/commit/d9d74bd16e6a99609f946396589535333ce4f249) Thanks [@kialj876](https://github.com/kialj876)! - Update to business tombstone composable - small tweak for setPublicDefault

## 0.10.0

### Minor Changes

- [#371](https://github.com/bcgov/business-ui/pull/371) [`592c3eb`](https://github.com/bcgov/business-ui/commit/592c3eb31bab3ec0c3c08ed9c66205ff3d54281e) Thanks [@deetz99](https://github.com/deetz99)! - Update useFilingPageWatcher to allow multiple step configuration passed to button control.

- [#366](https://github.com/bcgov/business-ui/pull/366) [`ab8c9a1`](https://github.com/bcgov/business-ui/commit/ab8c9a1bf8281437963217f5c0ec7230649df324) Thanks [@deetz99](https://github.com/deetz99)! - useFilingAlerts and useFilingTaskGuards composables to enhance UX

- [#360](https://github.com/bcgov/business-ui/pull/360) [`16c3efd`](https://github.com/bcgov/business-ui/commit/16c3efd7e44787bcf03e3d45faabadc2defaee63) Thanks [@deetz99](https://github.com/deetz99)! - Refactor composables/stores to use new business service.

- [#380](https://github.com/bcgov/business-ui/pull/380) [`0be66c2`](https://github.com/bcgov/business-ui/commit/0be66c227b7f9d922a04586d73da88ac89e308fe) Thanks [@deetz99](https://github.com/deetz99)! - Remove ModalError component and getErrorStatus util that are now implemented in connect-base

- [#375](https://github.com/bcgov/business-ui/pull/375) [`d024d41`](https://github.com/bcgov/business-ui/commit/d024d416aaf7e98d50042f55c2dcf0b22fb336d6) Thanks [@deetz99](https://github.com/deetz99)! - FormPreExistingCompanyProvisions form section component.

- [#373](https://github.com/bcgov/business-ui/pull/373) [`fdef260`](https://github.com/bcgov/business-ui/commit/fdef260cb2c173e156fe97526e3e99a40831e9f5) Thanks [@deetz99](https://github.com/deetz99)! - Add optional officeTypes param to useBusinessAddresses().getBusinessAddresses() to filter office types from api response.

- [#369](https://github.com/bcgov/business-ui/pull/369) [`2bf0256`](https://github.com/bcgov/business-ui/commit/2bf02568cb4367d3e4a85f91093a17c24f044b03) Thanks [@deetz99](https://github.com/deetz99)! - ManageOffices components, composable and zod schema

- [#376](https://github.com/bcgov/business-ui/pull/376) [`bdd55a9`](https://github.com/bcgov/business-ui/commit/bdd55a9954c84b8bfc0e3ce3d9e068d1a53e75dc) Thanks [@deetz99](https://github.com/deetz99)! - - FormDocumentDelivery component and zod schema.
  - Augment ComponentCustomProperties in new i18n declaration file to fix TS warnings in component template sections

### Patch Changes

- [#379](https://github.com/bcgov/business-ui/pull/379) [`0a0b1f4`](https://github.com/bcgov/business-ui/commit/0a0b1f44d1c9090d0fd4b7ab67b9bff95b88ac6c) Thanks [@kialj876](https://github.com/kialj876)! - Added support for public business response information, updated dissolution alert messaging

- [#361](https://github.com/bcgov/business-ui/pull/361) [`6720e1e`](https://github.com/bcgov/business-ui/commit/6720e1ebae2790496766abcbc047011c4c290090) Thanks [@kialj876](https://github.com/kialj876)! - postFiling - add optional custom headers

- [#372](https://github.com/bcgov/business-ui/pull/372) [`b26da63`](https://github.com/bcgov/business-ui/commit/b26da639b0541fb60f4366a94ba91727a61afceb) Thanks [@kialj876](https://github.com/kialj876)! - Update business warning/alerts pieces to reflect new api data

## 0.9.0

### Minor Changes

- [#357](https://github.com/bcgov/business-ui/pull/357) [`189fc1c`](https://github.com/bcgov/business-ui/commit/189fc1c1c24a31994b0d581ac13fb51aa33fada4) Thanks [@deetz99](https://github.com/deetz99)! - Update all dependencies - remove unnecessary custom css module workaround.

## 0.8.0

### Minor Changes

- [#354](https://github.com/bcgov/business-ui/pull/354) [`b93ec23`](https://github.com/bcgov/business-ui/commit/b93ec23fcce7165c48738ba27d8fb98fc841bcd4) Thanks [@deetz99](https://github.com/deetz99)! - Implement business service and cache layer abstraction data fetching

## 0.7.0

### Minor Changes

- [#351](https://github.com/bcgov/business-ui/pull/351) [`3e9044d`](https://github.com/bcgov/business-ui/commit/3e9044d44bf2ec7f095ab7a3228b3f9b478f40bd) Thanks [@deetz99](https://github.com/deetz99)! - <br>

  - Update useFiling.initFiling to optionally fetch the given business's addresses
  - useBusinessAddresses composable to return formatted business address objects

- [#353](https://github.com/bcgov/business-ui/pull/353) [`7008aa7`](https://github.com/bcgov/business-ui/commit/7008aa7c6dd4149810055dce3f41472ee1adf407) Thanks [@deetz99](https://github.com/deetz99)! - StaffPayment - add prop to disable resetting the model-value

## 0.6.1

### Patch Changes

- [#349](https://github.com/bcgov/business-ui/pull/349) [`a855b08`](https://github.com/bcgov/business-ui/commit/a855b082aa02f8bc1563ec608cd6fb83e62a6a87) Thanks [@deetz99](https://github.com/deetz99)! - Fix business permissions store to evaluate changeOfLiquidators correctly.

## 0.6.0

### Minor Changes

- [#346](https://github.com/bcgov/business-ui/pull/346) [`31057c9`](https://github.com/bcgov/business-ui/commit/31057c9d59e1120870de261cc0b92e87f115dd62) Thanks [@deetz99](https://github.com/deetz99)! - Add allowedActions prop to FormPartyDetails, TableBusiness, TableParty and TableColumnActions components to restrict allowed actions on a given table row.

### Patch Changes

- [#348](https://github.com/bcgov/business-ui/pull/348) [`e4e16d4`](https://github.com/bcgov/business-ui/commit/e4e16d43c665b1afb745811a7576761e43d409c7) Thanks [@deetz99](https://github.com/deetz99)! - Allow edits in FormPartyDetails component when it's a newly added party, add LiquidateType enum.

## 0.5.0

### Minor Changes

- [#341](https://github.com/bcgov/business-ui/pull/341) [`de467bd`](https://github.com/bcgov/business-ui/commit/de467bdfb6c612e3f801b473c60f405263727395) Thanks [@deetz99](https://github.com/deetz99)! - <br>

  - useFilingPageWatcher - initializes filing pages business, fees, etc
  - dissolution enums for filing subtypes and allowed filings
  - mockCommonApiCallsForFiling test util

### Patch Changes

- [#332](https://github.com/bcgov/business-ui/pull/332) [`439e937`](https://github.com/bcgov/business-ui/commit/439e9370dd2adbb0fb40974cb0d038f7bdce8743) Thanks [@kialj876](https://github.com/kialj876)! - ### useBusinessParty

  - add getPartiesMergedWithRelationships to support merging current party data with draft relationships data

  ### useFiling

  - update initFiling to support filing sub type
  - update initFiling to intialize fee information based on filing type and filing sub type
  - update initFiling to check user business permissions
  - add getCommonFilingPayloadData

  ### useManageParties

  - update addNewParty to add a role item if roleType is given

  ### enums

  - update ActionType (removed unused roles)
  - update AuthorizedAction (add OFFICER_CHANGE_FILING)
  - update FilingSubType (add reveiver sub types)
  - add ReceiverType (contains receiver sub types)
  - add RoleTypeUi enum

  ### useBusinessPermissionsStore

  - add permission checks for changeOfOfficers/Receivers/Liquidators

  ### useBusinessStore

  - add isAllowedFiling (moved util here and updated as needed)

  ### utils

  - isFilingAllowed moved into business store
  - several formating funtions added to support BusinessRelationship payloads

## 0.4.0

### Minor Changes

- [#327](https://github.com/bcgov/business-ui/pull/327) [`07320c4`](https://github.com/bcgov/business-ui/commit/07320c4b9732671d14dc236b0320bbe4e450b06c) Thanks [@deetz99](https://github.com/deetz99)! - Fix what modal displays when a filing initialization error occurs

## 0.3.1

### Patch Changes

- [#323](https://github.com/bcgov/business-ui/pull/323) [`5fc2db3`](https://github.com/bcgov/business-ui/commit/5fc2db31fd74762da4a5b63fd923f23ca9df9b86) Thanks [@deetz99](https://github.com/deetz99)! - Add "date" property to filing header payload creation

## 0.3.0

### Minor Changes

- [#318](https://github.com/bcgov/business-ui/pull/318) [`499edd1`](https://github.com/bcgov/business-ui/commit/499edd149a688fb009a2b48b2888866f1acf4ad0) Thanks [@cameron-eyds](https://github.com/cameron-eyds)! - Include liquidation enums for filing and filing sub types

## 0.2.0

### Minor Changes

- [#311](https://github.com/bcgov/business-ui/pull/311) [`1ef56ca`](https://github.com/bcgov/business-ui/commit/1ef56caefd3b319095480cfb48d1b95023bc8d30) Thanks [@cameron-eyds](https://github.com/cameron-eyds)! - Document ID component and schema

## 0.1.20

### Patch Changes

- [#303](https://github.com/bcgov/business-ui/pull/303) [`bce6cfc`](https://github.com/bcgov/business-ui/commit/bce6cfcd7e2ec497d21ecfd2073b6bf61a70a4cf) Thanks [@deetz99](https://github.com/deetz99)! - feat: CourtOrderPoa component and schema

- [#299](https://github.com/bcgov/business-ui/pull/299) [`4d82f2d`](https://github.com/bcgov/business-ui/commit/4d82f2d5be3d54d02adc5ba72acf917427ae5430) Thanks [@deetz99](https://github.com/deetz99)! - feat: Generic editable TableBusiness, TableParty and child components

- [#300](https://github.com/bcgov/business-ui/pull/300) [`29f393d`](https://github.com/bcgov/business-ui/commit/29f393de5458e41f6df16cd5bdc87d309e0585ef) Thanks [@kialj876](https://github.com/kialj876)! - Common filing composable, common business party code, moved filing nav/modals from officers into base layer

- [#306](https://github.com/bcgov/business-ui/pull/306) [`0bd309a`](https://github.com/bcgov/business-ui/commit/0bd309a803dd1cdbe5d8db80a2916d3ab38eb8d3) Thanks [@deetz99](https://github.com/deetz99)! - **New Components:**

  - PartyDetails sub form
  - ManageParties form/table

  **Composables:**

  - useManageParties - controls ManageParties component state/actions

  **CourtOrderPoa**

  - clear validation errors when hasPoa state changes

  **StaffPayment**

  - set required attribute
  - expose method to scroll and move focus to "NO_FEE" radio on form submit error

## 0.1.19

### Patch Changes

- [#301](https://github.com/bcgov/business-ui/pull/301) [`3fd8fb1`](https://github.com/bcgov/business-ui/commit/3fd8fb12a9372ab3db347950bd70d03d4facc303) Thanks [@kialj876](https://github.com/kialj876)! - Business Alerts component bug fix for unknown days

## 0.1.18

### Patch Changes

- [#296](https://github.com/bcgov/business-ui/pull/296) [`3bfcc34`](https://github.com/bcgov/business-ui/commit/3bfcc3417c3f4cf1c72526a379b183d9f960fb27) Thanks [@kialj876](https://github.com/kialj876)! - Business layer: useBusinessApi composable - updates to getParties, useBusinessStore - add folio, errorModal - add error more default config" -s

- [#297](https://github.com/bcgov/business-ui/pull/297) [`5ab625e`](https://github.com/bcgov/business-ui/commit/5ab625ead9abb59cc69a7f086da2afe0c4b7c0b1) Thanks [@deetz99](https://github.com/deetz99)! - feat: FormPartyName component

## 0.1.17

### Patch Changes

- [#288](https://github.com/bcgov/business-ui/pull/288) [`aa26296`](https://github.com/bcgov/business-ui/commit/aa26296522f80dcf6ce5f030e630175320a78594) Thanks [@deetz99](https://github.com/deetz99)! - feat: Reusable folio and certify nested forms

## 0.1.16

### Patch Changes

- [#289](https://github.com/bcgov/business-ui/pull/289) [`4fce5a5`](https://github.com/bcgov/business-ui/commit/4fce5a5695597b7c7d272498e5ecc517ac3da8b1) Thanks [@kialj876](https://github.com/kialj876)! - Business layer - staff modal on submit enhancements

## 0.1.15

### Patch Changes

- [#285](https://github.com/bcgov/business-ui/pull/285) [`9eaed2e`](https://github.com/bcgov/business-ui/commit/9eaed2e8725c7a47ac0eac0e89756ff1df1fe792) Thanks [@kialj876](https://github.com/kialj876)! - Business layer - staff payment updates

## 0.1.14

### Patch Changes

- [#281](https://github.com/bcgov/business-ui/pull/281) [`422d628`](https://github.com/bcgov/business-ui/commit/422d62841dca637484e5388901d22f1902bce614) Thanks [@kialj876](https://github.com/kialj876)! - Business layer - staff payment, ledger wrapper, filing layout updates, pinia-colada integration

- [#279](https://github.com/bcgov/business-ui/pull/279) [`cca6980`](https://github.com/bcgov/business-ui/commit/cca698034b9f0b9214edbec8ea55179a91d01f19) Thanks [@deetz99](https://github.com/deetz99)! - feat: FormAddress with nested option.

## 0.1.13

### Patch Changes

- [#277](https://github.com/bcgov/business-ui/pull/277) [`c0542be`](https://github.com/bcgov/business-ui/commit/c0542bec40e6cbf7dac6559ee7a43e0bba1cd9ed) Thanks [@deetz99](https://github.com/deetz99)! - chore: Update dependencies.

## 0.1.12

### Patch Changes

- [#273](https://github.com/bcgov/business-ui/pull/273) [`6bed0a7`](https://github.com/bcgov/business-ui/commit/6bed0a74959abb8842682a6e964241d2733bd7a6) Thanks [@kialj876](https://github.com/kialj876)! - Tickets: 30910, 30835 (business ledger and business alert components)

- [#275](https://github.com/bcgov/business-ui/pull/275) [`242ec02`](https://github.com/bcgov/business-ui/commit/242ec024063bd3a76c09c48683c3d1d7564cd159) Thanks [@kialj876](https://github.com/kialj876)! - 30835 - added test

## 0.1.11

### Patch Changes

- [#244](https://github.com/bcgov/business-ui/pull/244) [`370c175`](https://github.com/bcgov/business-ui/commit/370c175d07d03b61723e36c0a404caa19f20a182) Thanks [@deetz99](https://github.com/deetz99)! - Set Header and Breadcrumb default text to be 'BC Registries and Online Services' instead of 'SBC Connect'

- [#244](https://github.com/bcgov/business-ui/pull/244) [`370c175`](https://github.com/bcgov/business-ui/commit/370c175d07d03b61723e36c0a404caa19f20a182) Thanks [@deetz99](https://github.com/deetz99)! - Add business edit url to nuxt config, remove officer only i18n labels, add company info page i18n label

## 0.1.10

### Patch Changes

- [#242](https://github.com/bcgov/business-ui/pull/242) [`87dfb3a`](https://github.com/bcgov/business-ui/commit/87dfb3abfde4449d8b48ebf68b750c39b5f4240f) Thanks [@deetz99](https://github.com/deetz99)! - Rename validateBusinessAllowedFilings util to isFilingAllowed, add/fix tsdocs for some methods, fix padding in button control in filing layout

## 0.1.9

### Patch Changes

- [#237](https://github.com/bcgov/business-ui/pull/237) [`44eaf88`](https://github.com/bcgov/business-ui/commit/44eaf88094adf0a56577f171555306b099bc1604) Thanks [@deetz99](https://github.com/deetz99)! - Update pay/forms layer deps

## 0.1.8

### Patch Changes

- [#235](https://github.com/bcgov/business-ui/pull/235) [`92fcc09`](https://github.com/bcgov/business-ui/commit/92fcc09d92806aca8b3ef29ffd96fb1a390baf97) Thanks [@deetz99](https://github.com/deetz99)! - Update nuxt-pay dep.

## 0.1.7

### Patch Changes

- [#230](https://github.com/bcgov/business-ui/pull/230) [`248a325`](https://github.com/bcgov/business-ui/commit/248a325b8c946aa9a4db4c9948ac28459e6a0354) Thanks [@deetz99](https://github.com/deetz99)! - Update deps, add testids to button control

## 0.1.6

### Patch Changes

- [#227](https://github.com/bcgov/business-ui/pull/227) [`ddf1216`](https://github.com/bcgov/business-ui/commit/ddf1216f377632d8483ebc9199898074d521511e) Thanks [@deetz99](https://github.com/deetz99)! - Update connect layers deps, use connect tombstone, create filing tombstone helper composable, move business auth info fetch into business api composable. issue: bcgov/entity#29341

## 0.1.5

### Patch Changes

- [#220](https://github.com/bcgov/business-ui/pull/220) [`c0a0515`](https://github.com/bcgov/business-ui/commit/c0a0515e9b62bd9150206c9ea81429add6a28d97) Thanks [@deetz99](https://github.com/deetz99)! - Refactor all person-roles common components, interfaces, composables, utils, etc into business layer. issue: bcgov/entity#29341

## 0.1.4

### Patch Changes

- [#216](https://github.com/bcgov/business-ui/pull/216) [`07f8251`](https://github.com/bcgov/business-ui/commit/07f8251a23dd1fa6bbf510e5c54dad4a3a6a282e) Thanks [@deetz99](https://github.com/deetz99)! - Update deps and add css module. issue: bcgov/entity#29341

## 0.1.3

### Patch Changes

- [#212](https://github.com/bcgov/business-ui/pull/212) [`a484bba`](https://github.com/bcgov/business-ui/commit/a484bba34fa3795472a6ff9e8d3bed38a7521b50) Thanks [@deetz99](https://github.com/deetz99)! - Add test setup to base layer and init base layer CI. issue: bcgov/entity#29333

## 0.1.2

### Patch Changes

- [#210](https://github.com/bcgov/business-ui/pull/210) [`a5dbbea`](https://github.com/bcgov/business-ui/commit/a5dbbea55377822027a3246837e2765ace0d6e0a) Thanks [@deetz99](https://github.com/deetz99)! - Create shared test configs. issue: bcgov/entity#29332

## 0.1.1

### Patch Changes

- [#206](https://github.com/bcgov/business-ui/pull/206) [`535bd78`](https://github.com/bcgov/business-ui/commit/535bd780e4b2129497fada000a2b72769ede5320) Thanks [@deetz99](https://github.com/deetz99)! - Add connect-nuxt layers issue:bcgov/entity#29332
