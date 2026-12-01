<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useDemoStore } from '@/stores/useDemoStore';
import { useAuthStore } from '@/stores/useAuthStore';
import KpiCard from '@/components/ui/KpiCard.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import { formatKg, formatPaiseToINR } from '@/utils/format';
import { calculateDaysRemaining, summarizeClaimsPaise } from '@/utils/calculations';
import { ArrowRight, AlertTriangle, Compass } from 'lucide-vue-next';

const demo = useDemoStore();
const auth = useAuthStore();
const router = useRouter();

const activeCamps = computed(() => demo.dataset.camps.filter((c) => c.status === 'ACTIVE').length);
const admittedAnimals = computed(() => demo.dataset.animals.filter((a) => a.status === 'ADMITTED').length);
const totalFodderKg = computed(() =>
  demo.dataset.fodderStock.reduce((s, x) => s + x.availableKg, 0)
);
const lowStockCamps = computed(() =>
  demo.dataset.fodderStock.filter((s) => {
    const days = calculateDaysRemaining(s);
    return days !== null && days < (demo.activePolicy?.lowStockThresholdDays ?? 3);
  })
);
const claimSummary = computed(() => summarizeClaimsPaise(demo.dataset.claims));
const openGrievances = computed(() =>
  demo.dataset.grievances.filter((g) => !['RESOLVED', 'CLOSED'].includes(g.status))
);
</script>

<template>
  <div class="space-y-6">
    <!-- Role Hero Banner -->
    <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span class="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">
            {{ auth.currentUser?.department }} • {{ auth.currentUser?.scopeLevel }} Scope
          </span>
          <h1 class="mt-1 text-xl font-bold text-[#182536] dark:text-white">
            Welcome, {{ auth.currentUser?.name }}
          </h1>
          <p class="mt-1 text-sm text-[#66758A] dark:text-slate-400">
            {{ auth.currentUser?.description }}
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            @click="router.push(auth.getDefaultRouteForRole(auth.currentRoleId))"
          >
            Open Primary Workspace <ArrowRight class="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            @click="() => { demo.startWalkthrough(); router.push('/command-centre'); }"
          >
            <Compass class="h-3.5 w-3.5 text-[#0D9488]" />
            {{ demo.t.common.startWalkthrough }}
          </button>
        </div>
      </div>
    </div>

    <!-- KPIs -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <KpiCard
        :label="demo.t.kpi.activeCamps"
        :value="activeCamps"
        :subtext="`${demo.dataset.camps.length} total registered camps`"
        tone="teal"
      />
      <KpiCard
        :label="demo.t.kpi.admittedAnimals"
        :value="admittedAnimals"
        :subtext="`${demo.dataset.attendance.length} attendance records logged`"
        tone="green"
      />
      <KpiCard
        :label="demo.t.kpi.fodderStock"
        :value="formatKg(totalFodderKg)"
        :subtext="`${lowStockCamps.length} stock alerts (<3 days)`"
        :tone="lowStockCamps.length > 0 ? 'amber' : 'green'"
      />
      <KpiCard
        label="Sanctioned / Paid Claims (Demo)"
        :value="formatPaiseToINR(claimSummary.paid)"
        :subtext="`Claimed: ${formatPaiseToINR(claimSummary.claimed)}`"
        tone="default"
      />
    </div>

    <!-- Operational Attention Cards -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
        <div class="flex items-center justify-between mb-3">
          <h2 class="text-sm font-bold text-[#182536] dark:text-white flex items-center gap-2">
            <AlertTriangle class="h-4 w-4 text-amber-500" />
            Priority Operational Alerts
          </h2>
          <router-link to="/notifications" class="text-xs font-medium text-[#0D9488] hover:underline">
            View all
          </router-link>
        </div>
        <div class="space-y-2.5">
          <div
            v-for="n in demo.dataset.notifications.slice(0, 4)"
            :key="n.id"
            class="flex items-start justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/40"
          >
            <div>
              <p class="text-xs font-semibold text-[#182536] dark:text-slate-100">{{ n.title }}</p>
              <p class="mt-0.5 text-xs text-[#66758A] dark:text-slate-400">{{ n.message }}</p>
            </div>
            <StatusBadge :status="n.severity" size="sm" />
          </div>
        </div>
      </div>

      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
        <div class="flex items-center justify-between mb-3">
          <h2 class="text-sm font-bold text-[#182536] dark:text-white">
            Open Grievances &amp; Discrepancies
          </h2>
          <router-link to="/grievances" class="text-xs font-medium text-[#0D9488] hover:underline">
            Open Inbox
          </router-link>
        </div>
        <div class="space-y-2.5">
          <div
            v-for="g in openGrievances"
            :key="g.id"
            class="flex items-start justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/40"
          >
            <div>
              <p class="text-xs font-semibold text-[#182536] dark:text-slate-100">
                {{ g.id }} — {{ g.title }}
              </p>
              <p class="mt-0.5 text-xs text-[#66758A] dark:text-slate-400">
                SLA Due: {{ g.slaDueDate }}
                <span v-if="g.isOverdue" class="font-semibold text-[#D9534F]"> • OVERDUE</span>
              </p>
            </div>
            <StatusBadge :status="g.status" size="sm" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
