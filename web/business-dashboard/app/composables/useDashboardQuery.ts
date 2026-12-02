import { useQuery } from '@pinia/colada'

/** Cached queries for the dashboard-only calls, under the layer's account-scoped keys. */
export const useDashboardQuery = () => {
  const service = useDashboardService()
  const { base } = useBusinessQueryKeys()

  const keys = {
    arReminder: (businessId: string) => [...base.value, businessId, 'ar-reminder'] as const,
    businessComments: (businessId: string) => [...base.value, businessId, 'comments'] as const,
    couldFile: (legalType: string, state: string) => [...base.value, 'allowable', legalType, state] as const
  }

  const businessComments = (businessId: MaybeRefOrGetter<string>, enabled: MaybeRefOrGetter<boolean>) => useQuery({
    enabled: () => !!toValue(businessId) && toValue(enabled),
    key: () => keys.businessComments(toValue(businessId)),
    query: () => service.getBusinessComments(toValue(businessId))
  })

  const couldFile = (legalType: MaybeRefOrGetter<string>, state: MaybeRefOrGetter<string>) => useQuery({
    enabled: () => !!toValue(legalType) && !!toValue(state),
    key: () => keys.couldFile(toValue(legalType), toValue(state)),
    query: () => service.getCouldFile(toValue(legalType), toValue(state)),
    staleTime: 300000
  })

  return { businessComments, couldFile, keys }
}
