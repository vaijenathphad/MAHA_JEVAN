<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  status: string;
  size?: 'sm' | 'md';
}>();

const toneClass = computed(() => {
  const s = props.status.toUpperCase();
  if (
    [
      'ACTIVE',
      'APPROVED',
      'VERIFIED',
      'VERIFIED_DEMO',
      'FULLY_RECEIVED',
      'RECEIPT_VERIFIED',
      'RESOLVED',
      'CLOSED',
      'PAID',
      'ADMITTED',
      'AVAILABLE',
      'ADEQUATE',
      'SANCTIONED'
    ].includes(s)
  ) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800';
  }
  if (
    [
      'CRITICAL',
      'REJECTED',
      'PAYMENT_FAILED',
      'DISPUTED',
      'NOT_RECEIVED',
      'POOR_QUALITY',
      'SUSPENDED',
      'SEVERE',
      'DECEASED',
      'INSUFFICIENT'
    ].includes(s)
  ) {
    return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800';
  }
  if (
    [
      'WARNING',
      'HIGH',
      'MODERATE',
      'UNDER_REVIEW',
      'INFO_REQUESTED',
      'PENDING_CONFIRMATION',
      'PARTIALLY_RECEIVED',
      'IN_PROGRESS',
      'FOLLOW_UP_REQUIRED',
      'CORRECTION_REQUESTED',
      'ISOLATION',
      'ON_TRIP',
      'DISPATCHED',
      'OPERATIONAL_VERIFIED',
      'ELIGIBILITY_VERIFIED',
      'RETURNED',
      'REOPENED'
    ].includes(s)
  ) {
    return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800';
  }
  return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
});

const label = computed(() => props.status.replace(/_/g, ' '));
</script>

<template>
  <span
    class="inline-flex items-center rounded-full border font-medium tracking-wide whitespace-nowrap"
    :class="[
      toneClass,
      size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
    ]"
  >
    {{ label }}
  </span>
</template>
