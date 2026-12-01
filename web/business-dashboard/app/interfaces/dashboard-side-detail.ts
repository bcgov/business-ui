export interface DashboardSideDetail extends ConnectTombstoneSideDetail {
  /** test id suffix */
  name: string
  /** where the value is changed, when the user may change it */
  changeTo?: string
}
