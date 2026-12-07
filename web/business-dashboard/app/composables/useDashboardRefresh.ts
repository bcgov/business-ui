import type { InjectionKey } from 'vue'

const REFRESH_KEY: InjectionKey<() => Promise<void>> = Symbol('dashboard-refresh')

export const provideDashboardRefresh = (refresh: () => Promise<void>) => provide(REFRESH_KEY, refresh)

/** Reloads the dashboard's data after a change made from it (call in a component under the page). */
export const useDashboardRefresh = () => inject(REFRESH_KEY, async () => {})
