<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDemoStore } from '@/stores/useDemoStore';
import { useOperationsStore } from '@/stores/useOperationsStore';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import SideDrawer from '@/components/ui/SideDrawer.vue';
import type { Grievance, GrievanceStatus } from '@/types';

const demo = useDemoStore();
const ops = useOperationsStore();

const severityFilter = ref('ALL');
const selected = ref<Grievance | null>(null);
const actionNote = ref('');
const assignee = ref('Prakash Jadhav (Camp Supervisor)');

const filtered = computed(() =>
  demo.dataset.grievances.filter(
    (g) => severityFilter.value === 'ALL' || g.severity === severityFilter.value
  )
);

function getFarmerName(id: string) {
  return demo.dataset.farmers.find((f) => f.id === id)?.name || id;
}

function advance(status: GrievanceStatus) {
  if (!selected.value) return;
  ops.updateGrievanceStatus(
    selected.value.id,
    status,
    actionNote.value || `Status updated to ${status}`,
    assignee.value
  );
  actionNote.value = '';
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#182536] dark:text-white">
          Grievance Management &amp; SLA Tracking
        </h1>
        <p class="mt-0.5 text-sm text-[#66758A] dark:text-slate-400">
          Complaint inbox, linked delivery disputes, Marathi text/voice placeholders, and illustrative 24h SLA alerts.
        </p>
      </div>
      <select
        v-model="severityFilter"
        class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
      >
        <option value="ALL">All Severities</option>
        <option value="CRITICAL">Critical</option>
        <option value="HIGH">High</option>
        <option value="MEDIUM">Medium</option>
        <option value="LOW">Low</option>
      </select>
    </div>

    <div class="space-y-3">
      <div
        v-for="g in filtered"
        :key="g.id"
        class="rounded-xl border bg-white p-4 shadow-sm dark:bg-[#15202E]"
        :class="g.isOverdue ? 'border-[#D9534F]' : 'border-slate-200 dark:border-slate-800'"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-mono text-xs font-bold text-[#0D9488]">{{ g.id }}</span>
              <StatusBadge :status="g.severity" size="sm" />
              <span v-if="g.isOverdue" class="text-[11px] font-bold text-[#D9534F]">
                SLA OVERDUE (Due {{ g.slaDueDate }})
              </span>
            </div>
            <h2 class="text-sm font-bold mt-1">{{ g.title }}</h2>
            <p class="text-xs text-[#66758A] mt-0.5">
              Farmer: {{ getFarmerName(g.farmerId) }} • {{ g.description }}
            </p>
            <p v-if="g.marathiNote" class="mt-1 text-xs text-slate-600 dark:text-slate-300">
              मराठी नोंद: {{ g.marathiNote }}
            </p>
          </div>
          <div class="flex items-center gap-2">
            <StatusBadge :status="g.status" />
            <button
              type="button"
              class="rounded-lg bg-[#101C2C] px-3 py-1.5 text-xs font-semibold text-white dark:bg-[#0D9488]"
              @click="selected = g"
            >
              Manage
            </button>
          </div>
        </div>
      </div>
    </div>

    <SideDrawer
      :open="!!selected"
      :title="`Grievance ${selected?.id || ''}`"
      :subtitle="selected?.title"
      @close="selected = null"
    >
      <div v-if="selected" class="space-y-4 text-xs">
        <div class="rounded-lg bg-slate-50 p-3 dark:bg-slate-900/50 space-y-1">
          <p><strong>Category:</strong> {{ selected.category }}</p>
          <p v-if="selected.linkedDistributionId">
            <strong>Linked Fodder Distribution:</strong> {{ selected.linkedDistributionId }}
          </p>
          <p v-if="selected.voiceNoteDemoRef">
            <strong>Voice Note Placeholder:</strong> {{ selected.voiceNoteDemoRef }}
          </p>
        </div>

        <div class="space-y-2">
          <label class="block font-semibold">Assign To</label>
          <input v-model="assignee" type="text" class="w-full rounded-lg border px-3 py-2 dark:bg-[#1D2B3A]" />
          <label class="block font-semibold">Action / Resolution Note</label>
          <textarea v-model="actionNote" rows="3" class="w-full rounded-lg border px-3 py-2 dark:bg-[#1D2B3A]" />
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="rounded-lg bg-[#0D9488] px-3 py-1.5 font-semibold text-white"
            @click="advance('IN_PROGRESS')"
          >
            Mark In Progress
          </button>
          <button
            type="button"
            class="rounded-lg bg-[#22A06B] px-3 py-1.5 font-semibold text-white"
            @click="advance('RESOLVED')"
          >
            Resolve
          </button>
          <button
            type="button"
            class="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold"
            @click="advance('REOPENED')"
          >
            Reopen
          </button>
        </div>

        <div class="border-t border-slate-200 pt-3 dark:border-slate-800">
          <p class="font-bold mb-2">Resolution Timeline</p>
          <div v-for="(t, i) in selected.timeline" :key="i" class="mb-2 border-l-2 border-[#0D9488] pl-3">
            <p class="font-semibold">{{ t.status }} • {{ t.date }}</p>
            <p class="text-[#66758A]">{{ t.actor }}: {{ t.note }}</p>
          </div>
        </div>
      </div>
    </SideDrawer>
  </div>
</template>
