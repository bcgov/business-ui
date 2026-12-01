<script setup lang="ts">
const { tombstone } = useConnectTombstone()

const sideDetails = computed(() => tombstone.value.sideDetails as DashboardSideDetail[])
</script>

<template>
  <dl class="space-y-1 text-sm" data-testid="tombstone-side-details">
    <div
      v-for="detail in sideDetails"
      :key="detail.name"
      class="group flex flex-row flex-wrap items-center gap-2"
      :data-testid="`side-detail-${detail.name}`"
    >
      <dt class="font-bold text-neutral-highlighted">
        {{ detail.label }}:
      </dt>
      <dd class="flex flex-wrap items-center gap-2">
        {{ detail.value }}
        <UButton
          v-if="detail.changeTo"
          :aria-label="`${$t('label.change')} ${detail.label}`"
          class="p-0 opacity-0 focus-visible:opacity-100 group-hover:opacity-100"
          :data-testid="`side-detail-change-${detail.name}`"
          external
          icon="i-mdi-pencil"
          :label="$t('label.change')"
          size="xs"
          :to="detail.changeTo"
          variant="link"
        />
      </dd>
    </div>
  </dl>
</template>
