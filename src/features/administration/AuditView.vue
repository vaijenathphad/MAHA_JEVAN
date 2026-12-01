<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDemoStore } from '@/stores/useDemoStore';
import { History, Download } from 'lucide-vue-next';

const demo = useDemoStore();
const search = ref('');
const moduleFilter = ref('ALL');

const modules = computed(() =>
  Array.from(new Set(demo.dataset.auditEvents.map((e) => e.module)))
);

const filtered = computed(() =>
  demo.dataset.auditEvents.filter((e) => {
    const m1 = moduleFilter.value === 'ALL' || e.module === moduleFilter.value;
    const m2 =
      !search.value ||
      e.summary.toLowerCase().includes(search.value.toLowerCase()) ||
      e.actor.toLowerCase().includes(search.value.toLowerCase()) ||
      e.entityId.toLowerCase().includes(search.value.toLowerCase());
    return m1 && m2;
  })
);

function exportAudit() {
  const blob = new Blob([JSON.stringify(filtered.value, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'maha-jeevan-audit-trail-demo.json';
  a.click();
  URL.revokeObjectURL(url);
  demo.addToast('Exported audit trail JSON', 'success');
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#182536] dark:text-white flex items-center gap-2">
          <History class="h-6 w-6 text-[#0D9488]" />
          Audit Trail &amp; Evidence Lineage (Read-Only)
        </h1>
        <p class="mt-0.5 text-sm text-[#66758A] dark:text-slate-400">
          Chronological log of all simulated state transitions, inspections, fodder issues, and mock payments.
        </p>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:bg-[#1D2B3A]"
        @click="exportAudit"
      >
        <Download class="h-3.5 w-3.5" /> Export Audit Log
      </button>
    </div>

    <div class="flex flex-wrap gap-3">
      <input
        v-model="search"
        type="search"
        placeholder="Search actor, entity ID, or summary..."
        class="w-full sm:w-72 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
      />
      <select
        v-model="moduleFilter"
        class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
      >
        <option value="ALL">All Modules</option>
        <option v-for="m in modules" :key="m" :value="m">{{ m }}</option>
      </select>
    </div>

    <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
      <table class="w-full text-left text-xs">
        <thead class="border-b border-slate-200 bg-slate-50 text-[#66758A] dark:border-slate-800 dark:bg-slate-900/50">
          <tr>
            <th class="px-4 py-3">Timestamp</th>
            <th class="px-4 py-3">Actor &amp; Role</th>
            <th class="px-4 py-3">Module</th>
            <th class="px-4 py-3">Entity</th>
            <th class="px-4 py-3">Summary</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
          <tr v-for="ev in filtered" :key="ev.id">
            <td class="px-4 py-3 font-mono whitespace-nowrap">{{ ev.timestamp }}</td>
            <td class="px-4 py-3">
              <strong>{{ ev.actor }}</strong>
              <span class="block text-[#66758A]">{{ ev.role }}</span>
            </td>
            <td class="px-4 py-3">{{ ev.module }}</td>
            <td class="px-4 py-3 font-mono text-[#0D9488]">{{ ev.entityId }}</td>
            <td class="px-4 py-3">{{ ev.summary }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
