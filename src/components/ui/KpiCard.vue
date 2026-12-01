<script setup lang="ts">
defineProps<{
  label: string;
  value: string | number;
  subtext?: string;
  tone?: 'default' | 'teal' | 'green' | 'amber' | 'red';
}>();

const accentMap = {
  default: 'border-l-slate-400',
  teal: 'border-l-[#0D9488]',
  green: 'border-l-[#22A06B]',
  amber: 'border-l-[#F2B84B]',
  red: 'border-l-[#D9534F]'
};
</script>

<template>
  <div
    class="rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-[#15202E] border-l-4"
    :class="accentMap[tone || 'default']"
  >
    <div class="flex items-start justify-between gap-2">
      <p class="text-xs font-semibold uppercase tracking-wider text-[#66758A] dark:text-slate-400">
        {{ label }}
      </p>
      <slot name="icon" />
    </div>
    <p class="mt-2 text-2xl font-bold tracking-tight text-[#182536] dark:text-white">
      {{ value }}
    </p>
    <p v-if="subtext" class="mt-1 text-xs text-[#66758A] dark:text-slate-400">
      {{ subtext }}
    </p>
  </div>
</template>
