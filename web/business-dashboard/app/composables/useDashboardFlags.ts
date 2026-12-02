/** Single accessor for the dashboard's LaunchDarkly flags. */
export const useDashboardFlags = () => {
  const { getFeatureFlag } = useConnectLaunchDarkly()

  const getFlag = <T = unknown>(flag: LDFlag) => getFeatureFlag<T>(flag).value

  const isFlagOn = (flag: LDFlag) => !!getFlag(flag)

  /** Whether a list flag (entity types, identifiers, feature names) lists the exact value. */
  const isFlagListed = (flag: LDFlag, value?: string) => flagListIncludes(getFlag(flag), value)

  return { getFlag, isFlagListed, isFlagOn }
}
