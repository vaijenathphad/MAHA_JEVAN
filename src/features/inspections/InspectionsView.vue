<script setup lang="ts">
import { ref } from 'vue';
import { useDemoStore } from '@/stores/useDemoStore';
import { useOperationsStore } from '@/stores/useOperationsStore';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import { ShieldAlert, EyeOff, Eye } from 'lucide-vue-next';

const demo = useDemoStore();
const ops = useOperationsStore();

const physicalCounts = ref<Record<string, number>>({});
const recs = ref<Record<string, string>>({});

function getCampName(id: string) {
  return demo.dataset.camps.find((c) => c.id === id)?.name || id;
}

function submitCount(inspId: string) {
  const count = physicalCounts.value[inspId];
  if (count === undefined || count < 0) {
    demo.addToast('Please enter a valid physical headcount', 'error');
    return;
  }
  ops.submitBlindInspectionCount(inspId, count, {
    fodderOk: true,
    waterOk: true,
    cctvOk: true,
    recommendation: recs.value[inspId] || 'Physical count recorded by Flying Squad.'
  });
}
</script>

<template>
  <div class="space-y-5">
    <div>
      <h1 class="text-2xl font-bold text-[#182536] dark:text-white flex items-center gap-2">
        <ShieldAlert class="h-6 w-6 text-[#0D9488]" />
        Field Inspection &amp; Flying Squad
      </h1>
      <p class="mt-0.5 text-sm text-[#66758A] dark:text-slate-400">
        Inspectors record an independent physical headcount before the system expected count is revealed. Discrepancies trigger operational review without assuming guilt.
      </p>
    </div>

    <div class="space-y-4">
      <div
        v-for="insp in demo.dataset.inspections"
        :key="insp.id"
        class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span class="font-mono text-xs font-bold text-[#0D9488]">{{ insp.id }} • {{ insp.scheduledDate }}</span>
            <h2 class="text-base font-bold mt-0.5">{{ getCampName(insp.campId) }}</h2>
            <p class="text-xs text-[#66758A]">Inspector: {{ insp.inspectorName }}</p>
          </div>
          <StatusBadge :status="insp.status" />
        </div>

        <!-- Blind Count Workflow -->
        <div v-if="!insp.countSubmitted" class="mt-4 rounded-lg border border-amber-200 bg-amber-50/50 p-4 dark:border-amber-800 dark:bg-amber-950/20">
          <p class="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
            <EyeOff class="h-4 w-4" />
            Blind Count Mode: System expected count is hidden until you submit your independent physical count.
          </p>
          <div class="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <input
              v-model.number="physicalCounts[insp.id]"
              type="number"
              min="0"
              placeholder="Enter physical animal count..."
              class="rounded-lg border px-3 py-2 bg-white dark:bg-[#1D2B3A]"
            />
            <input
              v-model="recs[insp.id]"
              type="text"
              placeholder="Observation / recommendation..."
              class="rounded-lg border px-3 py-2 bg-white dark:bg-[#1D2B3A]"
            />
            <button
              type="button"
              class="rounded-lg bg-[#0D9488] px-4 py-2 font-semibold text-white hover:bg-teal-700"
              @click="submitCount(insp.id)"
            >
              Submit Blind Count &amp; Reveal
            </button>
          </div>
        </div>

        <!-- Revealed Comparison -->
        <div v-else class="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div class="rounded-lg bg-slate-50 p-3 dark:bg-slate-900/50">
            <p class="text-[#66758A]">Independent Physical Count</p>
            <p class="text-xl font-bold mt-0.5">{{ insp.independentPhysicalCount }}</p>
          </div>
          <div class="rounded-lg bg-slate-50 p-3 dark:bg-slate-900/50">
            <p class="text-[#66758A] flex items-center gap-1"><Eye class="h-3.5 w-3.5" /> System Expected Count</p>
            <p class="text-xl font-bold mt-0.5">{{ insp.systemExpectedCount }}</p>
          </div>
          <div class="rounded-lg bg-slate-50 p-3 dark:bg-slate-900/50">
            <p class="text-[#66758A]">Variance</p>
            <p
              class="text-xl font-bold mt-0.5"
              :class="
                Math.abs((insp.independentPhysicalCount || 0) - insp.systemExpectedCount) > 5
                  ? 'text-[#D9534F]'
                  : 'text-[#22A06B]'
              "
            >
              {{ (insp.independentPhysicalCount || 0) - insp.systemExpectedCount }}
            </p>
          </div>
        </div>

        <p v-if="insp.discrepancyNote" class="mt-3 text-xs text-[#D9534F] font-medium">
          {{ insp.discrepancyNote }}
        </p>
        <p v-if="insp.recommendation" class="mt-1 text-xs text-[#66758A]">
          <strong>Recommendation:</strong> {{ insp.recommendation }}
        </p>
      </div>
    </div>
  </div>
</template>
