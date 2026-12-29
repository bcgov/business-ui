<script setup lang="ts">
import mockParties from '#test-mocks/parties/json/with-ceased-director.json'

definePageMeta({
  layout: 'connect-auth',
  breadcrumbs: [{ label: 'Examples', to: '/' }, { label: 'Manage Parties - With Ceased Director' }]
})

const { tableState } = useManageParties()
const { tableState: noCeasedTableState } = useManageParties('manage-parties-no-ceased')
const { tableState: noTabTableState } = useManageParties('manage-parties-no-tab')
const { tableState: reviewTableState } = useManageParties('manage-parties-review')

function toTableState(json: typeof mockParties) {
  return json.map((p) => {
    return {
      // @ts-expect-error - party type enum/string mismatch
      new: formatPartyUi(p, undefined),
      // @ts-expect-error - party type enum/string mismatch
      old: formatPartyUi(p, undefined)
    }
  })
}

// Use the same mock directors without any ceased roles to demonstrate the empty Ceased tab.
const activeMockParties = mockParties.filter(p => p.roles.every(r => !r.cessationDate))

tableState.value = toTableState(mockParties)
// The Ceased tab is configured to remain visible even when there are no ceased directors.
noCeasedTableState.value = toTableState(activeMockParties)
// The Ceased tab is not enabled, so only the supplied active directors are displayed.
noTabTableState.value = toTableState(activeMockParties)
reviewTableState.value = toTableState(mockParties)

const activeParty = ref<ActivePartySchema | undefined>(undefined)
const noCeasedActiveParty = ref<ActivePartySchema | undefined>(undefined)
const noTabActiveParty = ref<ActivePartySchema | undefined>(undefined)
const loading = ref(false)

const allowedActions = [
  ManageAllowedAction.ADD,
  ManageAllowedAction.NAME_CHANGE,
  ManageAllowedAction.ADDRESS_CHANGE,
  ManageAllowedAction.EMAIL_CHANGE,
  ManageAllowedAction.EFFECTIVE_DATE_CHANGE,
  ManageAllowedAction.CESSATION_DATE_CHANGE,
  ManageAllowedAction.REMOVE
]
const columnsToDisplay: TablePartyColumnName[] = ['name', 'mailing', 'delivery', 'roles', 'effectiveDates', 'actions']
</script>

<template>
  <UContainer class="space-y-10">
    <ConnectPageSection
      :heading="{ label: 'Correction - With Ceased Directors' }"
      ui-body="p-10"
    >
      <ManageParties
        v-model:active-subject="activeParty"
        :loading="loading"
        :empty-text="loading ? `Loading...` : 'No parties'"
        table-title="Directors"
        subject="Director"
        variant="correct"
        :role-type="RoleTypeUi.DIRECTOR"
        :show-ceased-tab="true"
        :show-ceased-tab-when-empty="true"
        :allowed-actions="allowedActions"
        :columns-to-display="columnsToDisplay"
      />
    </ConnectPageSection>

    <ConnectPageSection
      :heading="{ label: 'Correction - No Ceased Directors' }"
      ui-body="p-10"
    >
      <ManageParties
        v-model:active-subject="noCeasedActiveParty"
        state-key="manage-parties-no-ceased"
        :loading="loading"
        :empty-text="loading ? `Loading...` : 'No parties'"
        table-title="Directors"
        subject="Director"
        variant="correct"
        :role-type="RoleTypeUi.DIRECTOR"
        :show-ceased-tab="true"
        :show-ceased-tab-when-empty="true"
        :allowed-actions="allowedActions"
        :columns-to-display="columnsToDisplay"
      />
    </ConnectPageSection>

    <ConnectPageSection
      :heading="{ label: 'Change of Directors Review' }"
      ui-body="p-10"
    >
      <p class="mb-4">
        In the Change of Directors review, the Ceased tab is displayed only when at least one ceased director exists.
      </p>
      <ManageParties
        state-key="manage-parties-review"
        :loading="loading"
        :empty-text="loading ? `Loading...` : 'No directors'"
        table-title="Directors"
        variant="readonly"
        :role-type="RoleTypeUi.DIRECTOR"
        :show-ceased-tab="true"
        :columns-to-display="columnsToDisplay"
      />
    </ConnectPageSection>

    <ConnectPageSection
      :heading="{ label: 'Standard Manage Parties - No Ceased Tab' }"
      ui-body="p-10"
    >
      <p class="mb-4">
        Without enabling the Ceased tab, Manage Parties displays the supplied parties in a single table.
      </p>
      <ManageParties
        v-model:active-subject="noTabActiveParty"
        state-key="manage-parties-no-tab"
        :loading="loading"
        :empty-text="loading ? `Loading...` : 'No parties'"
        table-title="Directors"
        subject="Director"
        :role-type="RoleTypeUi.DIRECTOR"
        :allowed-actions="allowedActions"
        :columns-to-display="columnsToDisplay"
      />
    </ConnectPageSection>
  </UContainer>
</template>
