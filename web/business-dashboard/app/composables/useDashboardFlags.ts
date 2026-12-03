/** Single accessor for the dashboard's LaunchDarkly flags. */
export const useDashboardFlags = () => {
  const { getFeatureFlag } = useConnectLaunchDarkly()

  /** Whether a list flag (entity types, identifiers, feature names) lists the exact value. */
  const isFlagListed = (flag: LDFlag, value?: string) =>
    flagListIncludes(getFeatureFlag<unknown>(flag).value, value)

  return { isFlagListed }
}
