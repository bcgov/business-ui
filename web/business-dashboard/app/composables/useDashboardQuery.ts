import { useQuery } from '@pinia/colada'

/** Cached queries for the dashboard-only calls, under the layer's account-scoped keys. */
export const useDashboardQuery = () => {
  const service = useDashboardService()
  const { base } = useBusinessQueryKeys()

  const keys = {
    affiliationRequests: (businessId: string) => [...base.value, businessId, 'affiliation-requests'] as const,
    competentAuthority: () => [...base.value, 'competent-authority'] as const,
    payErrors: (codes: string[]) => [...base.value, 'pay-errors', ...codes] as const,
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

  const affiliationRequests = (
    businessId: MaybeRefOrGetter<string>,
    accountId: MaybeRefOrGetter<number | string | undefined>
  ) => useQuery({
    enabled: () => !!toValue(businessId) && !!toValue(accountId),
    key: () => keys.affiliationRequests(toValue(businessId)),
    query: () => service.getAffiliationRequests(toValue(businessId), toValue(accountId)!)
  })

  const competentAuthority = (accountId: MaybeRefOrGetter<number | string | undefined>) => useQuery({
    enabled: () => !!toValue(accountId),
    key: () => keys.competentAuthority(),
    query: () => service.getIsCompetentAuthority(toValue(accountId)!),
    staleTime: 300000
  })

  const payErrors = (codes: MaybeRefOrGetter<string[]>) => useQuery({
    enabled: () => !!toValue(codes).length,
    key: () => keys.payErrors(toValue(codes)),
    query: () => service.getPayErrors(toValue(codes)),
    staleTime: 300000
  })

  return { affiliationRequests, businessComments, competentAuthority, couldFile, keys, payErrors }
}
