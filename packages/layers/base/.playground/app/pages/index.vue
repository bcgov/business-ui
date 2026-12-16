<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

definePageMeta({
  layout: 'connect-auth'
})

useHead({
  title: 'Business Base Layer Examples'
})

const localePath = useLocalePath()

const layoutExamples: DropdownMenuItem[] = [
  {
    label: 'Filing Layout',
    to: localePath('/examples/layouts/filing')
  }
]

const componentExamples: DropdownMenuItem[] = [
  {
    label: 'BusinessAlerts',
    to: localePath('/examples/components/BusinessAlerts')
  },
  {
    label: 'BusinessLedger',
    to: localePath('/examples/components/BusinessLedger')
  },
  {
    label: 'BusinessLedgerWrapper',
    to: localePath('/examples/components/BusinessLedger/Wrapper')
  },
  {
    label: 'Manager Components',
    description: 'Stateful sections managing form controls, data tables, and row edits',
    children: [
      {
        label: 'ManageAmalgamation',
        children: [
          {
            to: localePath('/examples/components/Manage/Amalgamation/Correct'),
            label: 'Correct'
          }
        ]
      },
      {
        label: 'ManageCourtOrders',
        children: [
          {
            to: localePath('/examples/components/Manage/CourtOrders'),
            label: 'Default'
          }
        ]
      },
      {
        label: 'ManageNameTranslations',
        children: [
          {
            to: localePath('/examples/components/Manage/NameTranslations'),
            label: 'Default'
          },
          {
            to: localePath('/examples/components/Manage/NameTranslations/correct'),
            label: 'Correct'
          },
          {
            to: localePath('/examples/components/Manage/NameTranslations/readonly'),
            label: 'Readonly'
          }
        ]
      },
      {
        label: 'ManageOffices',
        children: [
          {
            to: localePath('/examples/components/Manage/Offices'),
            label: 'Default'
          },
          {
            label: 'Allowed Actions',
            children: [
              {
                label: 'Add',
                to: localePath('/examples/components/Manage/Offices/allowed-actions/add')
              },
              {
                label: 'Edits',
                to: localePath('/examples/components/Manage/Offices/allowed-actions/edits')
              },
              {
                label: 'Remove',
                to: localePath('/examples/components/Manage/Offices/allowed-actions/remove')
              },
              {
                label: 'None',
                to: localePath('/examples/components/Manage/Offices/allowed-actions/none')
              }
            ]
          },
          {
            to: localePath('/examples/components/Manage/Offices/bc-canada-only'),
            label: 'BC/Canada Only'
          },
          {
            to: localePath('/examples/components/Manage/Offices/live-data'),
            label: 'Live Data'
          }
        ]
      },
      {
        label: 'ManageParties',
        children: [
          {
            to: localePath('/examples/components/Manage/Parties'),
            label: 'Default'
          },
          {
            to: localePath('/examples/components/Manage/Parties/with-configurable-fields'),
            label: 'With Configurable Fields'
          },
          {
            to: localePath('/examples/components/Manage/Parties/with-ceased-director'),
            label: 'With Ceased Director'
          },
          {
            to: localePath('/examples/components/Manage/Parties/director-change'),
            label: 'Director Change'
          },
          {
            to: localePath('/examples/components/Manage/Parties/liquidator'),
            label: 'Liquidator'
          },
          {
            label: 'Allowed Actions',
            children: [
              {
                label: 'Add',
                to: localePath('/examples/components/Manage/Parties/allowed-actions/add')
              },
              {
                label: 'Remove',
                to: localePath('/examples/components/Manage/Parties/allowed-actions/remove')
              },
              {
                label: 'Edits',
                to: localePath('/examples/components/Manage/Parties/allowed-actions/edits')
              },
              {
                label: 'Mixed',
                to: localePath('/examples/components/Manage/Parties/allowed-actions/mixed')
              }
            ]
          }
        ]
      },
      {
        label: 'ManageShareStructure',
        children: [
          {
            to: localePath('/examples/components/Manage/ShareStructure'),
            label: 'Default'
          },
          {
            to: localePath('/examples/components/Manage/ShareStructure/currency-other'),
            label: 'Currency Other'
          },
          {
            to: localePath('/examples/components/Manage/ShareStructure/real-data'),
            label: 'Real Data'
          }
        ]
      },
      {
        label: 'ManageYourCompany',
        children: [
          {
            to: localePath('/examples/components/Manage/YourCompany'),
            label: 'Correct'
          }
        ]
      }
    ]
  },
  {
    label: 'ModalStaffPay',
    to: localePath('/examples/components/Modal/StaffPay')
  },
  {
    label: 'Form Components',
    description: 'Forms, form sections and form sub sections',
    children: [
      {
        label: 'FormAmalgamation',
        children: [
          { label: 'Correct', to: localePath('/examples/components/Form/Amalgamation/Correct') },
          { label: 'Correct Statement', to: localePath('/examples/components/Form/Amalgamation/Correct/Statement') }
        ]
      },
      {
        label: 'FormBusinessName',
        to: localePath('/examples/components/Form/BusinessName')
      },
      {
        label: 'FormCertify',
        to: localePath('/examples/components/Form/Certify/default')
      },
      {
        label: 'FormConfirmAuthorization',
        to: localePath('/examples/components/Form/ConfirmAuthorization/default')
      },
      {
        label: 'FormConfirmCompletingParty',
        to: localePath('/examples/components/Form/ConfirmCompletingParty')
      },
      {
        label: 'FormCourtOrderPoa',
        children: [
          { label: 'Default', to: localePath('/examples/components/Form/CourtOrderPoa/default') },
          { label: 'Full', to: localePath('/examples/components/Form/CourtOrderPoa/full') }
        ]
      },
      {
        label: 'FormDetail',
        to: localePath('/examples/components/Form/Detail')
      },
      {
        label: 'FormDocumentDelivery',
        to: localePath('/examples/components/Form/DocumentDelivery')
      },
      {
        label: 'FormDocumentId',
        to: localePath('/examples/components/Form/DocumentId')
      },
      {
        label: 'FormDocumentUpload',
        children: [
          {
            label: 'Default',
            to: localePath('/examples/components/Form/DocumentUpload')
          },
          {
            label: 'Invalid',
            to: localePath('/examples/components/Form/DocumentUpload/invalid')
          }
        ]
      },
      {
        label: 'FormEffectiveDate',
        to: localePath('/examples/components/Form/EffectiveDate')
      },
      {
        label: 'FormEffectiveDateRange',
        to: localePath('/examples/components/Form/EffectiveDate/Range')
      },
      {
        label: 'FormFolio',
        children: [
          { label: 'Default', to: localePath('/examples/components/Form/Folio/default') },
          { label: 'With Default Folio', to: localePath('/examples/components/Form/Folio/with-default') }
        ]
      },
      {
        label: 'FormForeignJurisdiction',
        to: localePath('/examples/components/Form/ForeignJurisdiction')
      },
      {
        label: 'FormReviewList',
        to: localePath('/examples/components/Form/ReviewList')
      },
      {
        label: 'FormReviewWrapper',
        to: localePath('/examples/components/Form/ReviewWrapper')
      },
      {
        label: 'FormNameRequestNumber',
        to: localePath('/examples/components/Form/NameRequest/Number')
      },
      {
        label: 'FormNameTranslation',
        to: localePath('/examples/components/Form/NameTranslation')
      },
      {
        label: 'FormPreExistingCompanyRevisions',
        to: localePath('/examples/components/Form/PreExistingCompanyProvisions')
      }
    ]
  },
  {
    label: 'Table Examples',
    children: [
      {
        label: 'TableAmalgamation',
        to: localePath('/examples/components/Table/Amalgamation')
      },
      {
        label: 'TableBusiness',
        to: localePath('/examples/components/Table/Business')
      },
      {
        label: 'TableParty',
        to: localePath('/examples/components/Table/Party')
      },
      {
        label: 'TableShareStructure',
        to: localePath('/examples/components/Table/ShareStructure')
      }
    ]
  },
  {
    label: 'Sub Form',
    children: [
      {
        label: 'SubFormWrapper',
        to: localePath('/examples/components/SubForm/Wrapper')
      }
    ]
  }
]

const serviceExamples: DropdownMenuItem[] = [
  {
    label: 'Business Service',
    to: localePath('/examples/services/business')
  }
]
</script>

<template>
  <div class="my-10 space-y-5">
    <h1>Business Base Layer Examples</h1>
    <div class="flex gap-3">
      <UDropdownMenu
        :items="layoutExamples"
        :content="{ align: 'start' }"
      >
        <UButton
          label="Layout Examples"
          icon="i-lucide-menu"
          color="neutral"
          variant="outline"
        />
      </UDropdownMenu>

      <UDropdownMenu
        :items="componentExamples"
        :content="{ align: 'start' }"
        :ui="{ content: 'max-h-[60vh] overflow-y-auto' }"
      >
        <UButton
          label="Component Examples"
          icon="i-lucide-menu"
          color="neutral"
          variant="outline"
        />
      </UDropdownMenu>

      <UDropdownMenu
        :items="serviceExamples"
        :content="{ align: 'start' }"
      >
        <UButton
          label="Service Examples"
          icon="i-lucide-menu"
          color="neutral"
          variant="outline"
        />
      </UDropdownMenu>
    </div>
  </div>
</template>
