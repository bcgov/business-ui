<script setup lang="ts">
const {
  comments,
  downloadSummary,
  goToBusinessInfo,
  hasBusinessInfo,
  hasColinLink,
  hasComments,
  hasSummary,
  isBusinessInfoEnabled,
  isSummaryEnabled,
  menu,
  openComments
} = useTombstoneActions()

const isDownloading = ref(false)

async function onDownloadSummary() {
  isDownloading.value = true
  await downloadSummary()
  isDownloading.value = false
}
</script>

<template>
  <div class="-ml-2.5 flex flex-wrap items-center gap-1" data-testid="tombstone-links">
    <UButton
      v-if="hasComments"
      class="px-2.5"
      data-testid="tombstone-comments-btn"
      icon="i-mdi-message-text-outline"
      :label="$t('tombstone.comments', { count: comments?.length || 0 }, comments?.length || 0)"
      variant="ghost"
      @click="openComments"
    />

    <UTooltip v-if="hasColinLink" :text="$t('tombstone.tooltip.colinLink')">
      <UButton
        class="px-2.5"
        data-testid="tombstone-colin-link"
        external
        icon="i-mdi-file-document-edit-outline"
        :label="$t('tombstone.colinLink')"
        :to="COLIN_URL"
        variant="ghost"
      />
    </UTooltip>

    <UButton
      v-if="hasBusinessInfo"
      class="px-2.5"
      data-testid="tombstone-business-info-btn"
      :disabled="!isBusinessInfoEnabled"
      icon="i-mdi-file-document-edit-outline"
      :label="$t('tombstone.businessInfo')"
      variant="ghost"
      @click="goToBusinessInfo"
    />

    <UTooltip
      v-if="hasSummary"
      :text="isSummaryEnabled ? $t('tombstone.tooltip.summary') : $t('tombstone.tooltip.summaryDisabled')"
    >
      <!-- the wrapper takes the hover while the button is disabled -->
      <span class="inline-flex" data-testid="tombstone-summary">
        <UButton
          class="px-2.5"
          :class="{ 'pointer-events-none': !isSummaryEnabled }"
          data-testid="tombstone-summary-btn"
          :disabled="!isSummaryEnabled"
          icon="i-mdi-file-pdf-outline"
          :label="$t('tombstone.summary')"
          :loading="isDownloading"
          variant="ghost"
          @click="onDownloadSummary"
        />
      </span>
    </UTooltip>

    <UDropdownMenu
      v-if="menu.length"
      :content="{ align: 'start' }"
      :items="menu"
      :ui="{ item: 'text-primary data-[state=open]:text-primary' }"
    >
      <UButton
        class="px-2.5"
        data-testid="tombstone-more-actions-btn"
        :label="$t('tombstone.moreActions')"
        trailing-icon="i-mdi-chevron-down"
        variant="ghost"
      />
      <template #item-label="{ item }">
        <UTooltip :content="{ side: 'right' }" :text="item.tooltip">
          <span :data-testid="`tombstone-menu-${item.name}`">{{ item.label }}</span>
        </UTooltip>
      </template>
    </UDropdownMenu>
  </div>
</template>
