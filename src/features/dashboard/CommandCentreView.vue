<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDemoStore } from '@/stores/useDemoStore';
import KpiCard from '@/components/ui/KpiCard.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import EChartBox from '@/components/charts/EChartBox.vue';
import { formatKg, formatLitres, formatPaiseToINR } from '@/utils/format';
import { calculateDaysRemaining, summarizeClaimsPaise } from '@/utils/calculations';
import type { EChartsOption } from 'echarts';
import {
  Tent,
  PawPrint,
  Wheat,
  Droplets,
  AlertTriangle,
  ShieldAlert,
  IndianRupee
} from 'lucide-vue-next';

const demo = useDemoStore();
const districtFilter = ref<string>('ALL');

const filteredCamps = computed(() =>
  districtFilter.value === 'ALL'
    ? demo.dataset.camps
    : demo.dataset.camps.filter((c) => c.districtId === districtFilter.value)
);
const filteredCampIds = computed(() => new Set(filteredCamps.value.map((c) => c.id)));

const activeCampsCount = computed(
  () => filteredCamps.value.filter((c) => c.status === 'ACTIVE').length
);

const admittedAnimalsCount = computed(
  () =>
    demo.dataset.animals.filter(
      (a) => a.status === 'ADMITTED' && filteredCampIds.value.has(a.campId)
    ).length
);

const verifiedPresentCount = computed(() => {
  const verifiedAnimalIds = new Set(
    demo.dataset.attendance
      .filter((r) => filteredCampIds.value.has(r.campId) && (r.status === 'VERIFIED' || r.status === 'PRESENT'))
      .map((r) => r.animalId)
  );
  return verifiedAnimalIds.size;
});

const pendingAppsCount = computed(
  () =>
    demo.dataset.applications.filter(
      (a) =>
        (districtFilter.value === 'ALL' || a.districtId === districtFilter.value) &&
        ['SUBMITTED', 'UNDER_REVIEW', 'INFO_REQUESTED'].includes(a.status)
    ).length
);

const fodderSummary = computed(() => {
  const stocks = demo.dataset.fodderStock.filter((s) => filteredCampIds.value.has(s.campId));
  const totalKg = stocks.reduce((sum, s) => sum + s.availableKg, 0);
  const dailyBurn = stocks.reduce((sum, s) => sum + s.dailyConsumptionEstKg, 0);
  const days = dailyBurn > 0 ? Number((totalKg / dailyBurn).toFixed(1)) : 0;
  return { totalKg, days };
});

const waterSummary = computed(() => {
  const trips = demo.dataset.waterTrips.filter(
    (t) => districtFilter.value === 'ALL' || t.districtId === districtFilter.value
  );
  const scheduled = trips.reduce((s, t) => s + t.requestedLitres, 0);
  const delivered = trips.reduce((s, t) => s + (t.actualDeliveredLitres || 0), 0);
  const compliancePct = scheduled > 0 ? Math.round((delivered / scheduled) * 100) : 0;
  return { tripsCount: trips.length, scheduled, delivered, compliancePct };
});

const grievanceStats = computed(() => {
  const list = demo.dataset.grievances.filter(
    (g) => districtFilter.value === 'ALL' || g.districtId === districtFilter.value
  );
  const open = list.filter((g) => !['RESOLVED', 'CLOSED'].includes(g.status)).length;
  const overdue = list.filter((g) => g.isOverdue).length;
  return { open, overdue };
});

const inspectionsActionRequired = computed(
  () =>
    demo.dataset.inspections.filter(
      (i) =>
        (districtFilter.value === 'ALL' || i.districtId === districtFilter.value) &&
        i.status === 'FOLLOW_UP_REQUIRED'
    ).length
);

const claimStats = computed(() => {
  const list = demo.dataset.claims.filter(
    (c) => districtFilter.value === 'ALL' || c.districtId === districtFilter.value
  );
  return summarizeClaimsPaise(list);
});

// ECharts: Camp Capacity & Fodder Days
const campChartOption = computed<EChartsOption>(() => {
  const camps = filteredCamps.value;
  return {
    tooltip: { trigger: 'axis' },
    legend: { data: ['Capacity', 'Admitted Animals', 'Fodder Days (x10)'] },
    grid: { left: 40, right: 20, top: 36, bottom: 35 },
    xAxis: {
      type: 'category',
      data: camps.map((c) => c.name.replace(' Relief Camp', '').replace(' Chhavani', '')),
      axisLabel: { fontSize: 11 }
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: 'Capacity',
        type: 'bar',
        data: camps.map((c) => c.capacityAnimals),
        itemStyle: { color: '#94A3B8', borderRadius: [4, 4, 0, 0] }
      },
      {
        name: 'Admitted Animals',
        type: 'bar',
        data: camps.map(
          (c) => demo.dataset.animals.filter((a) => a.campId === c.id && a.status === 'ADMITTED').length
        ),
        itemStyle: { color: '#0D9488', borderRadius: [4, 4, 0, 0] }
      },
      {
        name: 'Fodder Days (x10)',
        type: 'line',
        data: camps.map((c) => {
          const stk = demo.dataset.fodderStock.find(
            (s) => s.campId === c.id && s.fodderType === 'DRY_FODDER'
          );
          const d = stk ? calculateDaysRemaining(stk) || 0 : 0;
          return Math.round(d * 10);
        }),
        itemStyle: { color: '#F2B84B' }
      }
    ]
  };
});

// ECharts: Financial Claims Pipeline
const claimsChartOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: 'axis' },
  grid: { left: 65, right: 20, top: 20, bottom: 30 },
  xAxis: {
    type: 'category',
    data: ['Claimed', 'Verified', 'Sanctioned', 'Paid (Mock)']
  },
  yAxis: {
    type: 'value',
    axisLabel: { formatter: (v: number) => `₹${Math.round(v / 1000)}k` }
  },
  series: [
    {
      type: 'bar',
      barWidth: '42%',
      data: [
        { value: claimStats.value.claimed / 100, itemStyle: { color: '#64748B' } },
        { value: claimStats.value.verified / 100, itemStyle: { color: '#0D9488' } },
        { value: claimStats.value.sanctioned / 100, itemStyle: { color: '#F2B84B' } },
        { value: claimStats.value.paid / 100, itemStyle: { color: '#22A06B' } }
      ],
      itemStyle: { borderRadius: [6, 6, 0, 0] }
    }
  ]
}));
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-[#182536] dark:text-white">
          {{ demo.t.nav.commandCentre }}
        </h1>
        <p class="mt-0.5 text-sm text-[#66758A] dark:text-slate-400">
          Real-time state relief visibility derived from local synthetic dataset.
        </p>
      </div>
      <div class="flex items-center gap-2">
        <label for="cmd-district" class="text-xs font-medium text-[#66758A]">Scope:</label>
        <select
          id="cmd-district"
          v-model="districtFilter"
          class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-[#1D2B3A]"
        >
          <option value="ALL">All Demo Districts</option>
          <option v-for="d in demo.dataset.districts" :key="d.id" :value="d.id">
            {{ d.name }}
          </option>
        </select>
      </div>
    </div>

    <!-- Headline KPIs -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <KpiCard
        :label="demo.t.kpi.activeCamps"
        :value="activeCampsCount"
        :subtext="`${filteredCamps.length} total camps in scope`"
        tone="teal"
      >
        <template #icon><Tent class="h-4 w-4 text-[#0D9488]" /></template>
      </KpiCard>

      <KpiCard
        :label="`${demo.t.kpi.admittedAnimals} / ${demo.t.kpi.verifiedPresent}`"
        :value="`${admittedAnimalsCount} / ${verifiedPresentCount}`"
        :subtext="`${pendingAppsCount} pending farmer applications`"
        tone="green"
      >
        <template #icon><PawPrint class="h-4 w-4 text-[#22A06B]" /></template>
      </KpiCard>

      <KpiCard
        :label="demo.t.kpi.fodderStock"
        :value="formatKg(fodderSummary.totalKg)"
        :subtext="`Est. ${fodderSummary.days} days aggregate reserve`"
        :tone="fodderSummary.days < 5 ? 'amber' : 'green'"
      >
        <template #icon><Wheat class="h-4 w-4 text-amber-500" /></template>
      </KpiCard>

      <KpiCard
        :label="demo.t.kpi.waterCompliance"
        :value="`${waterSummary.compliancePct}%`"
        :subtext="`Delivered ${formatLitres(waterSummary.delivered)} of ${formatLitres(waterSummary.scheduled)} scheduled`"
        tone="teal"
      >
        <template #icon><Droplets class="h-4 w-4 text-[#0D9488]" /></template>
      </KpiCard>
    </div>

    <!-- Secondary Governance KPIs -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <KpiCard
        :label="demo.t.kpi.openGrievances"
        :value="`${grievanceStats.open} Open (${grievanceStats.overdue} Overdue)`"
        subtext="Illustrative 24h SLA tracking"
        :tone="grievanceStats.overdue > 0 ? 'red' : 'default'"
      >
        <template #icon><AlertTriangle class="h-4 w-4 text-[#D9534F]" /></template>
      </KpiCard>

      <KpiCard
        label="Inspections Requiring Action"
        :value="inspectionsActionRequired"
        subtext="Independent blind-count discrepancies"
        :tone="inspectionsActionRequired > 0 ? 'amber' : 'green'"
      >
        <template #icon><ShieldAlert class="h-4 w-4 text-amber-500" /></template>
      </KpiCard>

      <KpiCard
        label="Claims: Sanctioned vs Paid (Mock)"
        :value="`${formatPaiseToINR(claimStats.sanctioned)} / ${formatPaiseToINR(claimStats.paid)}`"
        :subtext="`Total Claimed: ${formatPaiseToINR(claimStats.claimed)}`"
        tone="teal"
      >
        <template #icon><IndianRupee class="h-4 w-4 text-[#0D9488]" /></template>
      </KpiCard>
    </div>

    <!-- Charts Row -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
        <h2 class="text-sm font-bold text-[#182536] dark:text-white mb-1">
          Camp Capacity vs Admitted Animals &amp; Fodder Reserve
        </h2>
        <p class="text-xs text-[#66758A] mb-3">Derived from active camp &amp; fodder stock state</p>
        <EChartBox :option="campChartOption" aria-label="Camp capacity and fodder reserve chart" />
      </div>

      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
        <h2 class="text-sm font-bold text-[#182536] dark:text-white mb-1">
          Claims &amp; Finance Pipeline (Illustrative INR)
        </h2>
        <p class="text-xs text-[#66758A] mb-3">Distinguishes claimed, verified, sanctioned, and mock-paid amounts</p>
        <EChartBox :option="claimsChartOption" aria-label="Claims pipeline chart" />
      </div>
    </div>

    <!-- Recent Operational Alerts & Quick Actions -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <div class="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
        <div class="flex items-center justify-between mb-3">
          <h2 class="text-sm font-bold text-[#182536] dark:text-white">Critical Operational Alerts</h2>
          <router-link to="/audit" class="text-xs font-semibold text-[#0D9488] hover:underline">
            View Audit Trail →
          </router-link>
        </div>
        <div class="divide-y divide-slate-100 dark:divide-slate-800">
          <div
            v-for="n in demo.dataset.notifications"
            :key="n.id"
            class="flex items-center justify-between gap-3 py-3"
          >
            <div>
              <p class="text-xs font-semibold text-[#182536] dark:text-white">{{ n.title }}</p>
              <p class="text-xs text-[#66758A] dark:text-slate-400">{{ n.message }}</p>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <StatusBadge :status="n.severity" size="sm" />
              <router-link
                v-if="n.targetRoute"
                :to="n.targetRoute"
                class="rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                Inspect
              </router-link>
            </div>
          </div>
        </div>
      </div>

      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
        <h2 class="text-sm font-bold text-[#182536] dark:text-white mb-3">Command Quick Actions</h2>
        <div class="space-y-2">
          <router-link
            to="/fodder"
            class="block rounded-lg border border-slate-200 p-3 text-xs font-semibold hover:border-[#0D9488] hover:bg-teal-50/40 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            1. Resolve Tuljapur Low Fodder Stock
            <span class="block font-normal text-[#66758A] mt-0.5">Receive shipment or transfer from Naldurg</span>
          </router-link>
          <router-link
            to="/water"
            class="block rounded-lg border border-slate-200 p-3 text-xs font-semibold hover:border-[#0D9488] hover:bg-teal-50/40 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            2. Track Delayed JalDoot Tanker
            <span class="block font-normal text-[#66758A] mt-0.5">Advance MH-25-DEMO-402 trip simulation</span>
          </router-link>
          <router-link
            to="/inspections"
            class="block rounded-lg border border-slate-200 p-3 text-xs font-semibold hover:border-[#0D9488] hover:bg-teal-50/40 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            3. Review Flying Squad Discrepancy
            <span class="block font-normal text-[#66758A] mt-0.5">142 physical vs 158 system count at Ter Camp</span>
          </router-link>
          <router-link
            to="/claims"
            class="block rounded-lg border border-slate-200 p-3 text-xs font-semibold hover:border-[#0D9488] hover:bg-teal-50/40 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            4. Sanction &amp; Mock-Pay Claim
            <span class="block font-normal text-[#66758A] mt-0.5">CLM-2026-101 awaiting verification/sanction</span>
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>
