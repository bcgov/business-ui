export type FilingSystemTarget = 'legacy' | 'modern' | 'off'

export interface FilingTargetConfig {
  correction?: FilingSystemTarget
  filing?: FilingSystemTarget
  meta?: Record<string, unknown>
}

type FilingTargetEntry = FilingSystemTarget | FilingTargetConfig

/** A filing type's entry: a target, a config, or a config that also holds entries keyed by sub-type. */
export type FilingTypeEntry = FilingTargetEntry | (FilingTargetConfig & Record<string, unknown>)

/** Shape of the `supported-filings-config` flag. */
export type SupportedFilingsConfig = Partial<Record<string, FilingTypeEntry>>

const DEFAULT_TARGETS: FilingTargetConfig = { correction: 'off', filing: 'legacy' }

// filed and corrected in the legacy apps
const LEGACY_FILINGS = [
  FilingType.ALTERATION,
  FilingType.AMALGAMATION_APPLICATION,
  FilingType.ANNUAL_REPORT,
  FilingType.CHANGE_OF_ADDRESS,
  FilingType.CHANGE_OF_DIRECTORS,
  FilingType.CHANGE_OF_NAME,
  FilingType.CHANGE_OF_REGISTRATION,
  FilingType.CONTINUATION_IN,
  FilingType.CORRECTION,
  FilingType.INCORPORATION_APPLICATION,
  FilingType.REGISTRATION,
  FilingType.SPECIAL_RESOLUTION
]

const OFF_FILINGS = [FilingType.CHANGE_OF_LIQUIDATORS, FilingType.CHANGE_OF_RECEIVERS]

const DEFAULT_CONFIG: SupportedFilingsConfig = {
  ...Object.fromEntries(LEGACY_FILINGS.map(type => [type, 'legacy'])),
  ...Object.fromEntries(OFF_FILINGS.map(type => [type, 'off'])),
  // modern only, no correction
  [FilingType.CHANGE_OF_OFFICERS]: { correction: 'off', filing: 'modern' }
}

const SUB_TYPES = new Set<string>(Object.values(FilingSubType))

const mergeTargets = (...configs: Array<FilingTargetConfig | undefined>): FilingTargetConfig => {
  const merged: FilingTargetConfig = {}
  for (const config of configs) {
    if (!config) {
      continue
    }
    const { correction, filing, meta } = config
    Object.assign(merged, correction && { correction }, filing && { filing })
    if (meta) {
      merged.meta = { ...merged.meta, ...meta }
    }
  }
  return merged
}

const toTargets = (entry?: unknown): FilingTargetConfig | undefined => {
  if (!entry) {
    return undefined
  }
  return typeof entry === 'string'
    ? { correction: entry as FilingSystemTarget, filing: entry as FilingSystemTarget }
    : entry as FilingTargetConfig
}

/** The config's entry for the filing: its sub-type entry (over the type's meta) when there is one, else the type's. */
const resolveEntry = (
  config: SupportedFilingsConfig | undefined,
  filingType: string,
  filingSubType?: string
): FilingTargetConfig | undefined => {
  const entry = config?.[filingType]
  if (!entry || typeof entry === 'string') {
    return toTargets(entry)
  }
  const hasSubTypes = Object.keys(entry).some(key => SUB_TYPES.has(key))
  if (!hasSubTypes) {
    return entry
  }
  const subTypeTargets = filingSubType ? toTargets((entry as Record<string, unknown>)[filingSubType]) : undefined
  if (subTypeTargets) {
    return mergeTargets({ meta: entry.meta }, subTypeTargets)
  }
  return entry.filing || entry.correction
    ? { correction: entry.correction, filing: entry.filing, meta: entry.meta }
    : undefined
}

/**
 * Where a filing type is filed and corrected.
 * - the flag's entry wins over the built-in entry, which wins over legacy filing / no correction
 */
export const getSupportedFilingsConfig = (
  filingType: string,
  filingSubType?: string,
  flagConfig?: SupportedFilingsConfig
): FilingTargetConfig => mergeTargets(
  DEFAULT_TARGETS,
  resolveEntry(DEFAULT_CONFIG, filingType, filingSubType),
  resolveEntry(flagConfig, filingType, filingSubType)
)
