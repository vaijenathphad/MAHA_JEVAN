<script setup lang="ts">
import { useDemoStore } from '@/stores/useDemoStore';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import { Bell, CheckCheck } from 'lucide-vue-next';

const demo = useDemoStore();
</script>

<template>
  <div class="space-y-5 max-w-4xl">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#182536] dark:text-white flex items-center gap-2">
          <Bell class="h-6 w-6 text-[#0D9488]" />
          Notification Center (Demo)
        </h1>
        <p class="mt-0.5 text-sm text-[#66758A] dark:text-slate-400">
          Simulated operational alerts for low stock, delayed tankers, overdue grievances, and inspections.
        </p>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:bg-[#1D2B3A]"
        @click="demo.markAllNotificationsRead()"
      >
        <CheckCheck class="h-3.5 w-3.5" /> Mark All Read
      </button>
    </div>

    <div class="space-y-3">
      <div
        v-for="n in demo.dataset.notifications"
        :key="n.id"
        class="flex items-start justify-between gap-4 rounded-xl border bg-white p-4 shadow-sm dark:bg-[#15202E]"
        :class="n.read ? 'border-slate-200 opacity-75 dark:border-slate-800' : 'border-l-4 border-l-[#0D9488] border-slate-200 dark:border-slate-700'"
      >
        <div>
          <div class="flex items-center gap-2">
            <StatusBadge :status="n.severity" size="sm" />
            <span class="text-[11px] text-[#66758A]">{{ n.timestamp }}</span>
          </div>
          <h2 class="mt-1 text-sm font-bold">{{ n.title }}</h2>
          <p class="mt-0.5 text-xs text-[#66758A]">{{ n.message }}</p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button
            v-if="!n.read"
            type="button"
            class="text-xs font-medium text-[#0D9488] hover:underline"
            @click="demo.markNotificationRead(n.id)"
          >
            Mark Read
          </button>
          <router-link
            v-if="n.targetRoute"
            :to="n.targetRoute"
            class="rounded-md bg-[#101C2C] px-2.5 py-1 text-xs font-semibold text-white dark:bg-[#0D9488]"
          >
            Open
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>
