<script setup lang="ts">
import { useDemoStore } from '@/stores/useDemoStore';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-vue-next';

const demo = useDemoStore();
</script>

<template>
  <div class="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0">
    <div
      v-for="toast in demo.toasts"
      :key="toast.id"
      class="pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-3.5 shadow-lg dark:bg-[#1D2B3A]"
      :class="{
        'border-emerald-300 dark:border-emerald-700': toast.variant === 'success',
        'border-amber-300 dark:border-amber-700': toast.variant === 'warning',
        'border-red-300 dark:border-red-700': toast.variant === 'error',
        'border-slate-200 dark:border-slate-700': toast.variant === 'info'
      }"
    >
      <CheckCircle2 v-if="toast.variant === 'success'" class="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
      <AlertTriangle v-else-if="toast.variant === 'warning'" class="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
      <XCircle v-else-if="toast.variant === 'error'" class="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
      <Info v-else class="mt-0.5 h-5 w-5 shrink-0 text-[#0D9488]" />
      <div class="flex-1 text-sm">
        <p class="font-semibold text-[#182536] dark:text-white">{{ toast.title }}</p>
        <p v-if="toast.description" class="mt-0.5 text-xs text-[#66758A] dark:text-slate-300">
          {{ toast.description }}
        </p>
      </div>
      <button
        type="button"
        aria-label="Dismiss notification"
        class="text-slate-400 hover:text-slate-600"
        @click="demo.dismissToast(toast.id)"
      >
        <X class="h-4 w-4" />
      </button>
    </div>
  </div>
</template>
