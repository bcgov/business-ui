<script setup lang="ts">
const { business } = storeToRefs(useBusinessStore())
const { filings, isPending } = useDashboardLedger()

const isDismissed = ref(false)
const isExpanded = ref(false)

// the `todo.obligations` wording group and its list of changes
const wording = computed(() => getObligationsWording(business.value?.legalType))

/** A new, active business that has only filed its own application (the list is shown when there are no to-dos). */
const isShown = computed(() => !isDismissed.value
  && !!wording.value
  && business.value?.state === EntityState.ACTIVE
  && !isPending.value
  && hasOnlyApplicationFiling(filings.value)
)
</script>

<template>
  <div
    v-if="isShown && wording"
    class="flex gap-3 rounded-sm bg-shade-inverted p-5"
    data-testid="legal-obligations"
  >
    <UIcon
      :aria-label="$t('label.information')"
      class="mt-0.5 size-6 shrink-0 text-primary"
      name="i-mdi-information-outline"
      role="img"
    />
    <div class="flex min-w-0 grow flex-col gap-3">
      <i18n-t
        data-testid="legal-obligations-statement"
        :keypath="`todo.obligations.${wording.group}.statement`"
        scope="global"
        tag="p"
      >
        <template #title>
          <strong>{{ $t(`todo.obligations.${wording.group}.title`) }}</strong>
        </template>
        <template #act>
          <em>{{ $t(`todo.obligations.${wording.group}.act`) }}</em>
        </template>
      </i18n-t>
      <div
        v-if="isExpanded"
        class="space-y-3"
        data-testid="legal-obligations-details"
      >
        <p>{{ $t('todo.obligations.changesInclude') }}</p>
        <ul class="list-disc space-y-2 pl-5">
          <li v-for="change in wording.changes" :key="change">
            <strong>{{ $t(`todo.obligations.${wording.group}.changes.${change}.label`) }}</strong>
            - {{ $t(`todo.obligations.${wording.group}.changes.${change}.description`) }}
          </li>
        </ul>
        <UButton
          class="p-0 underline"
          data-testid="legal-obligations-link"
          :label="$t('todo.obligations.moreInfo')"
          target="_blank"
          :to="$t(`todo.obligations.${wording.group}.url`)"
          trailing-icon="i-mdi-open-in-new"
          variant="link"
        />
      </div>
      <div>
        <UButton
          :aria-expanded="isExpanded"
          class="p-0 underline"
          data-testid="legal-obligations-toggle"
          :label="isExpanded ? $t('todo.obligations.readLess') : $t('todo.obligations.readMore')"
          variant="link"
          @click="isExpanded = !isExpanded"
        />
      </div>
      <div class="flex justify-end">
        <UButton
          data-testid="legal-obligations-dismiss"
          :label="$t('label.dismiss')"
          @click="isDismissed = true"
        />
      </div>
    </div>
  </div>
</template>
