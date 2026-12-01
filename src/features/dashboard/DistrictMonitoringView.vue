<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDemoStore } from '@/stores/useDemoStore';
import { useOperationsStore } from '@/stores/useOperationsStore';
import KpiCard from '@/components/ui/KpiCard.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import { formatKg } from '@/utils/format';
import { calculateDaysRemaining } from '@/utils/calculations';
import { ArrowRightLeft, ShieldAlert, Download } from 'lucide-vue-next';

const demo = useDemoStore();
const ops = useOperationsStore();

const selectedDistrictId = ref('DIST-01');
const transferQty = ref(500);
const inspectorName = ref('Flying Squad Unit-01 (Meenakshi Sawant - Demo)');
const assignCampId = ref('CMP-01');

const districtCamps = computed(() =>
  demo.dataset.camps.filter((c) => c.districtId === selectedDistrictId.value)
);

const districtScorecards = computed(() =>
  demo.dataset.districts.map((d) => {
    const camps = demo.dataset.camps.filter((c) => c.districtId === d.id);
    const campIds = new Set(camps.map((c) => c.id));
    const fodderKg = demo.dataset.fodderStock
      .filter((s) => campIds.has(s.campId))
      .reduce((sum, s) => sum + s.availableKg, 0);
    const lowStock = demo.dataset.fodderStock.filter((s) => {
      if (!campIds.has(s.campId)) return false;
      const rem = calculateDaysRemaining(s);
      return rem !== null && rem < 3;
    }).length;
    const grievances = demo.dataset.grievances.filter(
      (g) => g.districtId === d.id && !['RESOLVED', 'CLOSED'].includes(g.status)
    ).length;
    return {
      district: d,
      campsCount: camps.length,
      fodderKg,
      lowStock,
      grievances
    };
  })
);

function handleAssignInspection() {
  ops.assignNewInspection(assignCampId.value, inspectorName.value);
}

function handleCrossDistrictTransfer() {
  ops.transferFodderBetweenCamps('CMP-04', 'CMP-01', 'DRY_FODDER', transferQty.value);
}

function exportDistrictSummary() {
  const payload = {
    exportedAt: new Date().toISOString(),
    note: 'MAHA-JEEVAN Demo District Report (Synthetic)',
    scorecards: districtScorecards.value
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `district-summary-${selectedDistrictId.value}.json`;
  a.click();
  URL.revokeObjectURL(url);
  demo.addToast('Exported district report JSON', 'success');
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#182536] dark:text-white">
          District Collector &amp; Divisional Monitoring
        </h1>
        <p class="mt-0.5 text-sm text-[#66758A] dark:text-slate-400">
          District scorecards, shortage escalation, cross-district fodder redistribution, and inspection dispatch.
        </p>
      </div>
      <div class="flex items-center gap-2">
        <select
          v-model="selectedDistrictId"
          aria-label="Select District"
          class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-[#1D2B3A]"
        >
          <option v-for="d in demo.dataset.districts" :key="d.id" :value="d.id">{{ d.name }}</option>
        </select>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:bg-[#1D2B3A]"
          @click="exportDistrictSummary"
        >
          <Download class="h-3.5 w-3.5" /> Export Report
        </button>
      </div>
    </div>

    <!-- District Comparison Scorecards -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div
        v-for="sc in districtScorecards"
        :key="sc.district.id"
        class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]"
      >
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-base font-bold text-[#182536] dark:text-white">{{ sc.district.name }}</h2>
            <p class="text-xs text-[#66758A]">{{ sc.district.division }}</p>
          </div>
          <StatusBadge :status="sc.district.droughtSeverity" />
        </div>
        <div class="mt-4 grid grid-cols-3 gap-3 text-center">
          <div class="rounded-lg bg-slate-50 p-2.5 dark:bg-slate-900/50">
            <p class="text-[11px] text-[#66758A]">Camps</p>
            <p class="text-lg font-bold">{{ sc.campsCount }}</p>
          </div>
          <div class="rounded-lg bg-slate-50 p-2.5 dark:bg-slate-900/50">
            <p class="text-[11px] text-[#66758A]">Fodder Stock</p>
            <p class="text-sm font-bold mt-1">{{ formatKg(sc.fodderKg) }}</p>
          </div>
          <div class="rounded-lg bg-slate-50 p-2.5 dark:bg-slate-900/50">
            <p class="text-[11px] text-[#66758A]">Open Grievances</p>
            <p class="text-lg font-bold text-amber-600">{{ sc.grievances }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Collector / Divisional Actions -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
        <h3 class="text-sm font-bold text-[#182536] dark:text-white flex items-center gap-2">
          <ShieldAlert class="h-4 w-4 text-[#0D9488]" />
          Assign Surprise Flying Squad Inspection
        </h3>
        <div class="mt-3 space-y-3">
          <div>
            <label class="block text-xs font-medium text-[#66758A] mb-1">Target Camp</label>
            <select
              v-model="assignCampId"
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
            >
              <option v-for="c in districtCamps" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-[#66758A] mb-1">Inspector / Squad</label>
            <input
              v-model="inspectorName"
              type="text"
              class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
            />
          </div>
          <button
            type="button"
            class="rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            @click="handleAssignInspection"
          >
            Assign Inspection Task
          </button>
        </div>
      </div>

      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
        <h3 class="text-sm font-bold text-[#182536] dark:text-white flex items-center gap-2">
          <ArrowRightLeft class="h-4 w-4 text-[#0D9488]" />
          Divisional Cross-District Fodder Redistribution (Simulation)
        </h3>
        <p class="mt-1 text-xs text-[#66758A]">
          Transfer surplus dry fodder from Morshi Camp (Amravati-Demo) to low-stock Tuljapur Camp (Dharashiv-Demo).
        </p>
        <div class="mt-3 flex items-end gap-3">
          <div class="flex-1">
            <label class="block text-xs font-medium text-[#66758A] mb-1">Quantity (kg)</label>
            <input
              v-model.number="transferQty"
              type="number"
              min="100"
              step="100"
              class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
            />
          </div>
          <button
            type="button"
            class="rounded-lg bg-[#101C2C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D2B3A] dark:bg-[#0D9488]"
            @click="handleCrossDistrictTransfer"
          >
            Execute Transfer
          </button>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <KpiCard
        label="District Camps"
        :value="districtCamps.length"
        subtext="Active & recommended camps"
        tone="teal"
      />
      <KpiCard
        label="District Inspections"
        :value="demo.dataset.inspections.filter((i) => i.districtId === selectedDistrictId).length"
        subtext="Scheduled & submitted"
        tone="amber"
      />
      <KpiCard
        label="District Claims"
        :value="demo.dataset.claims.filter((c) => c.districtId === selectedDistrictId).length"
        subtext="In finance pipeline"
        tone="green"
      />
    </div>
  </div>
</template>
