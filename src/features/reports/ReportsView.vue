<script setup lang="ts">
import { computed } from 'vue';
import { useDemoStore } from '@/stores/useDemoStore';
import EChartBox from '@/components/charts/EChartBox.vue';
import type { EChartsOption } from 'echarts';
import { BarChart3, Download } from 'lucide-vue-next';

const demo = useDemoStore();

const waterChart = computed<EChartsOption>(() => ({
  tooltip: { trigger: 'axis' },
  legend: { data: ['Scheduled (L)', 'Delivered (L)'] },
  xAxis: { type: 'category', data: demo.dataset.waterTrips.map((t) => t.id) },
  yAxis: { type: 'value' },
  series: [
    {
      name: 'Scheduled (L)',
      type: 'bar',
      data: demo.dataset.waterTrips.map((t) => t.requestedLitres),
      itemStyle: { color: '#94A3B8' }
    },
    {
      name: 'Delivered (L)',
      type: 'bar',
      data: demo.dataset.waterTrips.map((t) => t.actualDeliveredLitres || 0),
      itemStyle: { color: '#0D9488' }
    }
  ]
}));

const grievanceChart = computed<EChartsOption>(() => {
  const counts: Record<string, number> = {};
  demo.dataset.grievances.forEach((g) => {
    counts[g.status] = (counts[g.status] || 0) + 1;
  });
  return {
    tooltip: { trigger: 'item' },
    series: [
      {
        type: 'pie',
        radius: ['45%', '72%'],
        data: Object.entries(counts).map(([name, value]) => ({ name, value }))
      }
    ]
  };
});

function exportAllAnalytics() {
  const blob = new Blob([demo.exportJson()], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'maha-jeevan-analytics-export.json';
  a.click();
  URL.revokeObjectURL(url);
  demo.addToast('Exported analytics dataset JSON', 'success');
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#182536] dark:text-white flex items-center gap-2">
          <BarChart3 class="h-6 w-6 text-[#0D9488]" />
          Reports &amp; Analytics
        </h1>
        <p class="mt-0.5 text-sm text-[#66758A] dark:text-slate-400">
          Cross-module charts dynamically computed from the current synthetic local state.
        </p>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
        @click="exportAllAnalytics"
      >
        <Download class="h-3.5 w-3.5" /> Export Dataset JSON
      </button>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
        <h2 class="text-sm font-bold mb-2">Water Scheduled vs Actual Delivered (Litres)</h2>
        <EChartBox :option="waterChart" aria-label="Water scheduled vs delivered chart" />
      </div>
      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
        <h2 class="text-sm font-bold mb-2">Grievance Status Distribution</h2>
        <EChartBox :option="grievanceChart" aria-label="Grievance distribution chart" />
      </div>
    </div>
  </div>
</template>
