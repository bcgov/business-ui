import { z } from 'zod'

/** Staff filings filed from the dashboard's own modals. */
export type StaffFormType = FilingType.DISSOLUTION
  | FilingType.PUT_BACK_ON
  | FilingType.REGISTRARS_NOTATION
  | FilingType.REGISTRARS_ORDER

export type StaffModalType = StaffFormType | FilingType.ADMIN_FREEZE

export type StaffFilingGroupId = 'liquidatorFilings' | 'receiverFilings'

export type StaffFilingGroupAction = 'amendReceiver'
  | 'appointLiquidator'
  | 'appointReceiver'
  | 'ceaseLiquidator'
  | 'ceaseReceiver'
  | 'changeAddressLiquidator'
  | 'changeAddressReceiver'
  | 'intentToLiquidate'
  | 'liquidationReport'

export type StaffFilingAction = 'administrativeDissolution'
  | 'consentAmalgamationOut'
  | 'consentContinuationOut'
  | 'courtOrder'
  | 'delayDissolution'
  | 'freezeUnfreeze'
  | 'limitedRestorationExtension'
  | 'limitedRestorationToFull'
  | 'putBackOn'
  | 'recordConversion'
  | 'registrarsNotation'
  | 'registrarsOrder'
  | 'restoration'
  | 'staffAgmExtension'
  | StaffFilingGroupAction

export interface StaffFilingItem {
  /** `enable-new-feature` item the entry needs */
  feature?: string
  id: Exclude<StaffFilingAction, StaffFilingGroupAction>
  labelKey: string
}

export interface StaffFilingGroupItem {
  id: StaffFilingGroupAction
  labelKey: string
  subType: FilingSubType
}

export interface StaffFilingGroup {
  id: StaffFilingGroupId
  items: StaffFilingGroupItem[]
  labelKey: string
  /** person-roles route the items open */
  route: 'manageLiquidators' | 'manageReceivers'
}

export interface StaffMenuEntry {
  children?: StaffMenuEntry[]
  disabled: boolean
  id: StaffFilingAction | StaffFilingGroupId
  labelKey: string
}

export interface StaffMenuContext {
  can: (action: DashboardAction) => boolean
  isFrozen: boolean
  /** whether the `enable-new-feature` flag lists the feature */
  isMigrated: (feature: string) => boolean
  isVisible: (action: DashboardAction) => boolean
  /** STAFF_FILINGS and a base company */
  showGroups: boolean
}

const label = (key: string) => `staffFiling.menu.${key}`

/** The top-level menu items, in menu order. */
export const STAFF_FILING_ITEMS: StaffFilingItem[] = [
  { id: 'registrarsNotation', labelKey: label('registrarsNotation') },
  { id: 'registrarsOrder', labelKey: label('registrarsOrder') },
  { id: 'courtOrder', labelKey: label('courtOrder') },
  { id: 'recordConversion', labelKey: label('recordConversion') },
  { id: 'administrativeDissolution', labelKey: label('administrativeDissolution') },
  { id: 'restoration', labelKey: label('restoration') },
  { id: 'putBackOn', labelKey: label('putBackOn') },
  { id: 'freezeUnfreeze', labelKey: label('adminFreeze') },
  { id: 'consentAmalgamationOut', labelKey: label('consentAmalgamationOut') },
  { id: 'consentContinuationOut', labelKey: label('consentContinuationOut') },
  { id: 'delayDissolution', labelKey: label('delayDissolution') },
  { feature: 'migrated-agm-extension', id: 'staffAgmExtension', labelKey: label('agmExtension') },
  { id: 'limitedRestorationExtension', labelKey: label('limitedRestorationExtension') },
  { id: 'limitedRestorationToFull', labelKey: label('limitedRestorationToFull') }
]

const groupItem = (id: StaffFilingGroupAction, subType: FilingSubType): StaffFilingGroupItem =>
  ({ id, labelKey: label(id), subType })

/** The receiver and liquidator filings, opened in person-roles with their sub-type. */
export const STAFF_FILING_GROUPS: StaffFilingGroup[] = [
  {
    id: 'receiverFilings',
    items: [
      groupItem('appointReceiver', FilingSubType.APPOINT_RECEIVER),
      groupItem('ceaseReceiver', FilingSubType.CEASE_RECEIVER),
      groupItem('amendReceiver', FilingSubType.AMEND_RECEIVER),
      groupItem('changeAddressReceiver', FilingSubType.CHANGE_ADDRESS_RECEIVER)
    ],
    labelKey: label('receiverFilings'),
    route: 'manageReceivers'
  },
  {
    id: 'liquidatorFilings',
    items: [
      groupItem('appointLiquidator', FilingSubType.APPOINT_LIQUIDATOR),
      groupItem('ceaseLiquidator', FilingSubType.CEASE_LIQUIDATOR),
      groupItem('changeAddressLiquidator', FilingSubType.CHANGE_ADDRESS_LIQUIDATOR),
      groupItem('intentToLiquidate', FilingSubType.INTENT_TO_LIQUIDATE),
      groupItem('liquidationReport', FilingSubType.LIQUIDATION_REPORT)
    ],
    labelKey: label('liquidatorFilings'),
    route: 'manageLiquidators'
  }
]

/** Items that are also under the tombstone's More Actions. */
export const MORE_ACTIONS_DUPLICATES: Array<StaffMenuEntry['id']> = [
  'consentAmalgamationOut',
  'consentContinuationOut',
  'delayDissolution'
]

/**
 * The Add Staff Filing menu.
 * - item: shown when visible, disabled when it can't be filed now
 * - item with a feature: left out until the feature is listed
 * - group: shown with `showGroups`; its items always listed, disabled when they can't be filed now
 * - 3 entries or fewer: the More Actions duplicates are dropped
 */
export const getStaffFilingMenu = (ctx: StaffMenuContext): StaffMenuEntry[] => {
  const items = STAFF_FILING_ITEMS
    .filter(item => (!item.feature || ctx.isMigrated(item.feature)) && ctx.isVisible(item.id))
    .map(item => ({
      disabled: !ctx.can(item.id),
      id: item.id,
      labelKey: item.id === 'freezeUnfreeze' && ctx.isFrozen ? label('adminUnfreeze') : item.labelKey
    }))
  const groups = ctx.showGroups
    ? STAFF_FILING_GROUPS.map(group => ({
      children: group.items.map(item => ({ disabled: !ctx.can(item.id), id: item.id, labelKey: item.labelKey })),
      disabled: false,
      id: group.id,
      labelKey: group.labelKey
    }))
    : []
  const entries: StaffMenuEntry[] = [...items, ...groups]
  return entries.length <= 3 ? entries.filter(entry => !MORE_ACTIONS_DUPLICATES.includes(entry.id)) : entries
}

export interface StaffFormState {
  courtOrderNumber: string
  isPlanOfArrangement: boolean
  notation: string
}

export const NOTATION_MAX_LENGTH = 2000

/** Dissolution and put back on ask for a detail; the registrar's filings for their own text. */
export const isDetailForm = (filingType: StaffFormType) =>
  filingType === FilingType.DISSOLUTION || filingType === FilingType.PUT_BACK_ON

/** The staff filing form's rules. */
export function getStaffFilingSchema(filingType: StaffFormType) {
  const t = useNuxtApp().$i18n.t

  return z.object({
    courtOrderNumber: z.string()
      .refine(value => !value || !/^\s|\s$/.test(value), t('staffFiling.validation.invalidSpaces'))
      .refine(value => !value || (value.length >= 5 && value.length <= 20),
        t('staffFiling.validation.courtOrderNumberInvalid')),
    isPlanOfArrangement: z.boolean(),
    notation: z.string().max(NOTATION_MAX_LENGTH, t('connect.validation.maxChars', { count: NOTATION_MAX_LENGTH }))
  }).superRefine((form, ctx) => {
    if (form.isPlanOfArrangement && !form.courtOrderNumber) {
      ctx.addIssue({ code: 'custom', message: t('validation.courtOrderNumberRequired'), path: ['courtOrderNumber'] })
    }
    if (!form.notation.trim()) {
      const message = isDetailForm(filingType)
        ? t('staffFiling.validation.enterDetail')
        : t('staffFiling.validation.enterFiling', { filing: t(`filingName.${filingType}`) })
      ctx.addIssue({ code: 'custom', message, path: ['notation'] })
    }
  })
}

/** The filing's own data from the form. */
export const buildStaffFormData = (
  filingType: StaffFormType,
  form: StaffFormState,
  today: string
): Record<string, unknown> => {
  const { courtOrderNumber: fileNumber, notation } = form
  const effectOfOrder = form.isPlanOfArrangement ? 'planOfArrangement' : ''
  switch (filingType) {
    case FilingType.PUT_BACK_ON:
      return { details: notation, ...(!!fileNumber && { courtOrder: { effectOfOrder, fileNumber } }) }
    case FilingType.DISSOLUTION:
      return {
        details: notation,
        dissolutionDate: today,
        dissolutionType: FilingSubType.DISSOLUTION_ADMINISTRATIVE,
        ...(!!fileNumber && { courtOrder: { effectOfOrder, fileNumber, orderDetails: notation } })
      }
    default:
      return { ...(!!fileNumber && { effectOfOrder, fileNumber }), orderDetails: notation }
  }
}

/** The data of a freeze (or unfreeze when frozen). */
export const buildFreezeData = (isFrozen: boolean) => ({ freeze: !isFrozen })

/**
 * The POST body of a submitted (not draft) staff filing.
 * - header: name and today's date only, as the old app sent (no certifiedBy / accountId)
 */
export const buildStaffFilingBody = (
  business: BusinessDataPublic,
  filingType: FilingType,
  data: Record<string, unknown>,
  today: string
): FilingSubmissionBody<FilingRecord> => {
  // startDate: firms only
  const { foundingDate, identifier, legalName, legalType, startDate } = business as BusinessDataPublic & {
    startDate?: string
  }
  const body = {
    filing: {
      business: { foundingDate, identifier, legalName, legalType, startDate },
      header: { date: today, name: filingType },
      [filingType]: data
    }
  }
  // the layer's submission header type requires certifiedBy / accountId, which these filings never sent
  return body as unknown as FilingSubmissionBody<FilingRecord>
}
