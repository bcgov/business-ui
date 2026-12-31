<script setup lang="ts">
import { DateTime } from 'luxon'

const { t } = useI18n()

const filing = inject<BusinessLedgerItem>('filing')!

const yyyyMmDd = filing.data?.agmExtension?.expireDateApprovedExt
const date = yyyyMmDd ? toDate(yyyyMmDd) : undefined
const extendedDate = (date && toFormattedDateStr(date, DateTime.DATE_MED)) || `[${t('label.unknown').toLowerCase()}]`
</script>

<template>
  <p>
    <strong>{{ $t('label.agmDetail') }}:</strong> {{ $t('filingText.agmExtension', { date: extendedDate }) }}
  </p>
</template>
