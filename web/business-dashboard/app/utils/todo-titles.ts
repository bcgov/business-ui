export type Translate = (key: string, named?: Record<string, unknown>, plural?: number) => string

/** Task header fields the layer's header type does not declare. */
export type TodoHeader = FilingHeaderResponse & {
  ARFilingYear?: number
  arDueDate?: string
  arMaxDate?: string
  correctedFilingSubType?: FilingSubType
  correctedFilingType?: FilingType
  liquidationReportYear?: number
  lrDueDate?: string
  subType?: FilingSubType
}

export interface TodoTextContext {
  /** full description of the business's legal type */
  corpDescription: string
  filingName: (type: FilingType, subType?: FilingSubType, year?: number, status?: FilingStatus) => string
  isFirm: boolean
  t: Translate
}

interface TitleInput {
  ctx: TodoTextContext
  header: TodoHeader
  isAlteringToBen: boolean
  /** the filing's own name */
  name: string
  subType?: FilingSubType
}

const PRIORITY_TITLES = [FilingType.ALTERATION, FilingType.CORRECTION, FilingType.SPECIAL_RESOLUTION]

const DISSOLUTION_TITLES = [
  FilingSubType.DISSOLUTION_ADMINISTRATIVE,
  FilingSubType.DISSOLUTION_DELAY,
  FilingSubType.DISSOLUTION_INVOLUNTARY,
  FilingSubType.DISSOLUTION_VOLUNTARY
]

const subTypeTitle = ({ ctx, subType }: TitleInput) => ctx.t(`todo.subTypeTitle.${subType}`)

/** Titles that are not just the filing's name. */
const TITLES: Partial<Record<FilingType, (input: TitleInput) => string>> = {
  [FilingType.ALTERATION]: ({ ctx, isAlteringToBen, name }) => isAlteringToBen
    ? ctx.t('todo.title.alterationToBen', {
      corp: ctx.corpDescription,
      name: ctx.filingName(FilingType.CHANGE_OF_COMPANY_INFO)
    })
    : name,
  [FilingType.ANNUAL_REPORT]: ({ ctx, header }) => ctx.t('todo.title.annualReport', { year: header.ARFilingYear }),
  [FilingType.CHANGE_OF_ADDRESS]: ({ ctx }) => ctx.t('todo.title.changeOfAddress'),
  [FilingType.CHANGE_OF_DIRECTORS]: ({ ctx }) => ctx.t('todo.title.changeOfDirectors'),
  [FilingType.CHANGE_OF_LIQUIDATORS]: subTypeTitle,
  [FilingType.CHANGE_OF_RECEIVERS]: subTypeTitle,
  [FilingType.CHANGE_OF_REGISTRATION]: ({ ctx }) =>
    ctx.t('todo.title.changeOfRegistration', { corp: ctx.corpDescription }),
  [FilingType.CORRECTION]: ({ ctx, header, name }) => ctx.t('todo.title.correction', {
    corrected: header.correctedFilingType
      ? ctx.filingName(header.correctedFilingType, header.correctedFilingSubType)
      : '',
    name
  }),
  [FilingType.DISSOLUTION]: ({ ctx, name, subType }) => {
    if (!subType || !DISSOLUTION_TITLES.includes(subType)) {
      return name
    }
    return ctx.t(`todo.dissolution.${ctx.isFirm && subType === FilingSubType.DISSOLUTION_VOLUNTARY ? 'firm' : subType}`)
  },
  [FilingType.REVIEW_IMPORTED_DATA]: ({ ctx }) => ctx.t('todo.title.reviewImportedData'),
  [FilingType.TRANSITION]: ({ ctx }) => ctx.t('todo.title.transition')
}

/** The to-do's title: the filing's name unless the filing type has its own wording. */
export const getTodoTitle = (input: TitleInput): string => {
  const { ctx, header, name } = input
  const title = TITLES[header.name]?.(input) ?? name
  return header.priority && PRIORITY_TITLES.includes(header.name) ? ctx.t('todo.title.priority', { title }) : title
}
