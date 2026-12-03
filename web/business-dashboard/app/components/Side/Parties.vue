<script setup lang="ts">
const props = defineProps<{
  emailShown?: boolean
  expandTop?: boolean
  name: string
  parties: OrgPerson[]
}>()

const items = computed(() => props.parties.map((party, index) => ({
  label: getPartyName(party),
  party,
  value: String(index)
})))
</script>

<template>
  <UAccordion
    class="max-h-[336px] overflow-y-auto"
    :data-testid="`side-parties-${name}`"
    :default-value="expandTop ? '0' : undefined"
    :items="items"
    trailing-icon="i-mdi-chevron-down"
    :ui="{ body: 'px-4', label: 'font-bold text-neutral-highlighted', trigger: 'cursor-pointer gap-4 px-4' }"
  >
    <template #leading="{ item }">
      <UAvatar
        size="xs"
        :text="item.label.charAt(0)"
        :ui="{ fallback: 'text-white', root: 'bg-primary' }"
      />
    </template>
    <template #body="{ item }">
      <div class="space-y-3 pl-10 text-sm">
        <div v-if="emailShown" :data-testid="`side-parties-${name}-email`">
          <p class="pb-1 text-neutral-highlighted">
            {{ $t('label.email') }}
          </p>
          <p class="break-all">
            {{ item.party.officer.email || $t('label.notEntered') }}
          </p>
        </div>
        <SideAddress :address="item.party" />
      </div>
    </template>
  </UAccordion>
</template>
