<script setup lang="ts">
import type { ManagePartiesProps } from '#business/app/interfaces'
import type { ExpandedState } from '@tanstack/vue-table'
import { omit } from 'es-toolkit'
import { FormLiquidatorDetails, FormPartyDetails } from '#components'

const props = withDefaults(defineProps<ManagePartiesProps>(), {
  showFormerName: true
})

const {
  roleType,
  subject,
  stateKey = 'manage-parties',
  allowedActions,
  labelOverrides,
  variant = 'default',
  modelName = 'activeSubject',
  preventActions = false,
  actionPreventedSignal = 0,
  showFormerName = true,
  showCeasedTab = false,
  showCeasedTabWhenEmpty = false
} = props

const tableTitle = computed(() => props.tableTitle)

const emit = defineEmits<{
  'action-prevented': []
}>()

const activeSubject = defineModel<ActivePartySchema | undefined>('active-subject')

const expandedState = ref<ExpandedState | undefined>(undefined)
const addingSubject = ref(false)

let editSubjectLabel = ''

const tableTarget = 'parties-table'
const formTarget = 'party-details-form'

const { t } = useI18n()
const { alerts, attachAlerts } = useFilingAlerts(stateKey)
const { messageId, targetId } = attachAlerts(tableTarget, activeSubject)

const {
  tableState,
  addSubject,
  removeSubject,
  undoSubject,
  editSubject
} = useManageParties(stateKey, {
  cleanupFn: cleanupForm
})

const {
  shouldPreventActions,
  tableAllowedActions,
  tableLabels,
  setActiveSubjectAlert,
  clearAllAlerts
} = useManageCommon({
  stateKey,
  variant,
  allowedActions,
  labelOverrides,
  preventActions: () => preventActions,
  actionPreventedSignal: () => actionPreventedSignal,
  activeSubjects: {
    subject: activeSubject,
    alertTarget: formTarget
  }
})

const activeSubjectSchema = getActivePartySchema(roleType)

// role specific sub forms - the liquidator form also captures how the liquidator was appointed
const detailsForm = roleType === RoleTypeUi.LIQUIDATOR ? FormLiquidatorDetails : FormPartyDetails

type PartyTab = 'active' | 'ceased'

const hasCeasedTabForRole = hasCeasedTab(roleType)

const showCeasedTabForRole = computed(() =>
  showCeasedTab
  && hasCeasedTabForRole
  && (showCeasedTabWhenEmpty || tableState.value.some(isRowCeased))
)

const selectedTab = ref<PartyTab>('active')
const isCeasedTab = computed(() => selectedTab.value === 'ceased')

// classify by the original state so a party doesn't jump tabs while it's being changed
function isRowCeased(party: TableBusinessState<PartySchema>) {
  return !!roleType && isPartyCeased(party.old ?? party.new, roleType)
}

const displayedTableState = computed(() => showCeasedTabForRole.value
  ? tableState.value.filter(party => isRowCeased(party) === isCeasedTab.value)
  : tableState.value
)

const partyAllowedActions = computed(() => {
  // a ceased party can only be corrected - it can't be removed or have its roles changed (which would un-cease it).
  // ADD is dropped too since the party form treats it as "allow any edit"
  if (isCeasedTab.value) {
    const notAllowedWhenCeased = [ManageAllowedAction.ADD, ManageAllowedAction.REMOVE, ManageAllowedAction.ROLE_CHANGE]
    return (tableAllowedActions.value ?? Object.values(ManageAllowedAction))
      .filter(a => !notAllowedWhenCeased.includes(a))
  }
  return tableAllowedActions.value
})

const getAllowedActions = (row: TableBusinessRow<PartySchema>) => {
  const actions = [...(partyAllowedActions.value ?? Object.values(ManageAllowedAction))]
  const effectiveDate = props.effectiveDate

  const roles = row.original.new.roles ?? []
  const isFutureCeased = !!effectiveDate && roles.some(role =>
    !!role.cessationDate && role.cessationDate > effectiveDate
  )

  if (isFutureCeased) {
    return actions.filter(action => action !== ManageAllowedAction.REMOVE)
  }

  return actions
}

const headerActions = computed(() => {
  const allowAddSubject = !tableAllowedActions.value || tableAllowedActions.value.includes(ManageAllowedAction.ADD)
  if (!allowAddSubject) {
    return undefined
  }

  return [
    {
      'label': t('label.addSubject', { subject }),
      'variant': 'outline' as const,
      'icon': 'i-mdi-plus',
      'data-alert-focus-target': targetId,
      'aria-describedby': messageId,
      'onClick': initAddSubject
    }
  ]
})

const tabs = computed<{ value: PartyTab, label?: string, icon?: string }[]>(() => [
  { value: 'active', label: tableTitle.value, icon: 'i-mdi-account' },
  { value: 'ceased', label: t('label.ceasedSubject', { subject: tableTitle.value }), icon: 'i-mdi-account-off' }
])

function selectTab(tab: PartyTab) {
  if (tab === selectedTab.value) {
    return
  }
  if (shouldPreventActions.value) {
    onActionPrevented()
    return
  }
  selectedTab.value = tab
}

function onTabKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault()
    selectTab(isCeasedTab.value ? 'active' : 'ceased')
    document.getElementById(`${stateKey}-tab-${selectedTab.value}`)?.focus()
  }
}

function initAddSubject() {
  if (shouldPreventActions.value) {
    onActionPrevented()
    return
  }
  activeSubject.value = activeSubjectSchema.parse({})
  addingSubject.value = true
  selectedTab.value = 'active'
}

function cleanupForm() {
  expandedState.value = undefined
  addingSubject.value = false
  activeSubject.value = undefined
}

function getPartyLabel(party: PartySchema): string {
  const nameProps = party.name
  if (!nameProps) {
    return ''
  }
  const name = nameProps.partyType === PartyType.PERSON
    ? [nameProps.firstName, nameProps.middleName, nameProps.lastName].filter(Boolean).join(' ')
    : nameProps.businessName || ''

  return name.toUpperCase()
}

// Drops the address ids from an edited party so the submitted payload is unchanged from before
// (the party schema has no address id, so parsing the row used to strip them).
// Unlike offices, the api doesn't need them: the filer finds an existing party by `entity.identifier`
// and updates its current delivery/mailing address in place, ignoring the address id (lear business-filer
// `update_relationship_addresses`). New parties always get new address records.
function omitAddressIds(address: PartySchema['address']): PartySchema['address'] {
  type AddressWithId = PartySchema['address']['deliveryAddress'] & { id?: string }
  return {
    ...address,
    deliveryAddress: omit(address.deliveryAddress as AddressWithId, ['id']),
    mailingAddress: omit(address.mailingAddress as AddressWithId, ['id'])
  }
}

function initEditSubject(row: TableBusinessRow<PartySchema>) {
  const subject = cloneDeep(row.original.new)
  activeSubject.value = { ...subject, address: omitAddressIds(subject.address) }
  editSubjectLabel = getPartyLabel(row.original.new)
  expandedState.value = { [row.id]: true }
}

function onActionPrevented() {
  setActiveSubjectAlert()
  emit('action-prevented')
}
</script>

<template>
  <component
    :is="sectionTitle ? 'section' : 'div'"
    class="space-y-4 sm:space-y-6"
    data-testid="manage-parties"
    @pointerdown="clearAllAlerts"
    @keydown="clearAllAlerts"
  >
    <div v-if="sectionTitle">
      <h2 class="text-base">
        {{ sectionTitle }}
      </h2>
      <p v-if="sectionDescription">
        {{ sectionDescription }}
      </p>
    </div>
    <ConnectPageSection
      :heading="{
        label: tableTitle,
        icon: 'i-mdi-account-supervisor',
        ui: showCeasedTabForRole
          ? 'bg-shade-secondary pl-0 pr-4 pt-3 pb-0 sm:pl-0 sm:pr-6 rounded-t-md text-base'
          : 'bg-shade-secondary px-4 py-3 sm:px-6 rounded-t-md text-base',
        level: sectionTitle ? 'h3' : 'h2'
      }"
      :actions="headerActions"
    >
      <template v-if="showCeasedTabForRole" #header>
        <component :is="sectionTitle ? 'h3' : 'h2'" class="sr-only">
          {{ tableTitle }}
        </component>
        <div class="flex items-end justify-between gap-2.5">
          <div
            role="tablist"
            class="flex"
            data-testid="parties-tabs"
          >
            <button
              v-for="tab in tabs"
              :id="`${stateKey}-tab-${tab.value}`"
              :key="tab.value"
              type="button"
              role="tab"
              :aria-selected="selectedTab === tab.value"
              :aria-controls="`${stateKey}-tabpanel`"
              :tabindex="selectedTab === tab.value ? 0 : -1"
              :data-testid="`parties-tab-${tab.value}`"
              class="flex items-center gap-2.5 px-4 py-3 text-base font-semibold text-neutral-highlighted"
              :class="[
                // the first tab sits against the card edge, so keep its outer corner square
                'rounded-t-2xl first:rounded-tl-none',
                selectedTab === tab.value
                  ? 'bg-default border-b-3 border-primary'
                  : 'bg-default/50 hover:bg-default/75 border-b-3 border-transparent'
              ]"
              @click="selectTab(tab.value)"
              @keydown="onTabKeydown"
            >
              <UIcon
                v-if="tab.icon"
                :name="tab.icon"
                class="size-6 shrink-0 text-primary"
              />
              {{ tab.label }}
            </button>
          </div>
          <div class="flex items-center gap-2.5 pb-3">
            <UButton
              v-for="(action, i) in headerActions"
              :key="i"
              v-bind="action"
            />
          </div>
        </div>
      </template>
      <template #default>
        <component
          :is="detailsForm"
          v-if="addingSubject && activeSubject"
          v-model="activeSubject"
          v-bind="partyFormProps"
          :subject="subject!"
          :name="modelName"
          variant="add"
          :state-key="stateKey"
          class="p-6"
          @done="() => addSubject(activeSubject)"
          @cancel="cleanupForm"
        />
        <USeparator />
        <!-- e.g. a notice above the table (review imported data's "fill in the missing information" alert) -->
        <slot name="before-table" />
        <TableParty
          :id="showCeasedTabForRole ? `${stateKey}-tabpanel` : undefined"
          v-model:expanded="expandedState"
          :role="showCeasedTabForRole ? 'tabpanel' : undefined"
          :aria-labelledby="showCeasedTabForRole ? `${stateKey}-tab-${selectedTab}` : undefined"
          :data="displayedTableState"
          :loading
          :empty-text="isCeasedTab ? $t('label.noCeasedSubject', { subject: tableTitle }) : emptyText"
          :allowed-actions="partyAllowedActions"
          :get-allowed-actions="getAllowedActions"
          :as-of-date="props.effectiveDate"
          :prevent-actions="shouldPreventActions"
          :label-overrides="tableLabels"
          :columns="columnsToDisplay"
          :show-former-name="showFormerName"
          :task-guard-config="{
            messageId,
            targetId,
            message: alerts[tableTarget]
          }"
          @init-edit="initEditSubject"
          @remove="removeSubject"
          @undo="undoSubject"
          @action-prevented="onActionPrevented"
        >
          <template #expanded="{ row }">
            <component
              :is="detailsForm"
              v-if="activeSubject"
              v-model="activeSubject"
              v-bind="partyFormProps"
              :allowed-actions="getAllowedActions(row)"
              :original-name="row.original.old?.name"
              :hide-remove="partyFormProps?.hideRemove || isCeasedTab"
              :name="modelName"
              :variant="getExpandedFormVariant(variant, row)"
              :subject="editSubjectLabel"
              :state-key="stateKey"
              class="px-4 sm:px-6"
              @cancel="cleanupForm"
              @done="() => editSubject(activeSubject, row)"
              @remove="removeSubject(row)"
            />
          </template>
        </TableParty>
      </template>
    </ConnectPageSection>
  </component>
</template>
