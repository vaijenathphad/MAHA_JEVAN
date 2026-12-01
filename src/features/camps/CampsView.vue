<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDemoStore } from '@/stores/useDemoStore';
import { useOperationsStore } from '@/stores/useOperationsStore';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import SideDrawer from '@/components/ui/SideDrawer.vue';
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue';
import type { CampStatus, ReliefCamp } from '@/types';
import { formatKg } from '@/utils/format';

const demo = useDemoStore();
const ops = useOperationsStore();

const selectedCamp = ref<ReliefCamp | null>(null);
const pendingTransition = ref<{ camp: ReliefCamp; next: CampStatus } | null>(null);

const nextValidStatus: Record<CampStatus, CampStatus[]> = {
  DRAFT: ['SUBMITTED'],
  SUBMITTED: ['INSPECTED'],
  INSPECTED: ['RECOMMENDED'],
  RECOMMENDED: ['SANCTIONED'],
  SANCTIONED: ['ACTIVE'],
  ACTIVE: ['SUSPENDED', 'CLOSED'],
  SUSPENDED: ['ACTIVE', 'CLOSED'],
  CLOSED: []
};

function getAdmittedCount(campId: string) {
  return demo.dataset.animals.filter((a) => a.campId === campId && a.status === 'ADMITTED').length;
}

function getCampFodderKg(campId: string) {
  return demo.dataset.fodderStock
    .filter((s) => s.campId === campId)
    .reduce((sum, s) => sum + s.availableKg, 0);
}

function confirmCampTransition() {
  if (!pendingTransition.value) return;
  ops.transitionCampStatus(pendingTransition.value.camp.id, pendingTransition.value.next);
  pendingTransition.value = null;
}

const districtMap = computed(() =>
  Object.fromEntries(demo.dataset.districts.map((d) => [d.id, d.name]))
);
</script>

<template>
  <div class="space-y-5">
    <div>
      <h1 class="text-2xl font-bold text-[#182536] dark:text-white">Relief Camp Management</h1>
      <p class="mt-0.5 text-sm text-[#66758A] dark:text-slate-400">
        Camp directory, capacity utilization, infrastructure checklists, and lifecycle governance.
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="c in demo.dataset.camps"
        :key="c.id"
        class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between dark:border-slate-800 dark:bg-[#15202E]"
      >
        <div>
          <div class="flex items-start justify-between gap-2">
            <div>
              <p class="font-mono text-[11px] text-[#0D9488] font-semibold">{{ c.code }}</p>
              <h2 class="text-base font-bold text-[#182536] dark:text-white mt-0.5">{{ c.name }}</h2>
              <p class="text-xs text-[#66758A]">{{ districtMap[c.districtId] }}</p>
            </div>
            <StatusBadge :status="c.status" size="sm" />
          </div>

          <div class="mt-4 space-y-1.5 text-xs">
            <div class="flex justify-between">
              <span class="text-[#66758A]">Capacity Utilization</span>
              <span class="font-semibold">{{ getAdmittedCount(c.id) }} / {{ c.capacityAnimals }} animals</span>
            </div>
            <div class="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                class="h-full bg-[#0D9488]"
                :style="{ width: `${Math.min(100, Math.round((getAdmittedCount(c.id) / c.capacityAnimals) * 100))}%` }"
              />
            </div>
            <div class="flex justify-between pt-1">
              <span class="text-[#66758A]">Fodder Stock</span>
              <span class="font-semibold">{{ formatKg(getCampFodderKg(c.id)) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-[#66758A]">Vet Coverage</span>
              <span class="font-medium">{{ c.vetOfficerName }}</span>
            </div>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            class="text-xs font-semibold text-[#0D9488] hover:underline"
            @click="selectedCamp = c"
          >
            Checklist &amp; Details
          </button>
          <div class="flex gap-1.5">
            <button
              v-for="nxt in nextValidStatus[c.status]"
              :key="nxt"
              type="button"
              class="rounded-md bg-[#101C2C] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#1D2B3A] dark:bg-[#0D9488]"
              @click="pendingTransition = { camp: c, next: nxt }"
            >
              Move to {{ nxt }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Camp Details Drawer -->
    <SideDrawer
      :open="!!selectedCamp"
      :title="selectedCamp?.name || ''"
      :subtitle="selectedCamp?.code"
      @close="selectedCamp = null"
    >
      <div v-if="selectedCamp" class="space-y-4 text-xs">
        <div class="rounded-lg bg-slate-50 p-3.5 dark:bg-slate-900/50 space-y-1">
          <p><strong>Operator:</strong> {{ selectedCamp.operatorName }}</p>
          <p><strong>Supervisor:</strong> {{ selectedCamp.supervisorName }}</p>
          <p><strong>Vet Officer:</strong> {{ selectedCamp.vetOfficerName }}</p>
          <p><strong>Established:</strong> {{ selectedCamp.establishedDate }}</p>
        </div>
        <div>
          <p class="font-bold text-sm mb-2">Infrastructure Readiness Checklist</p>
          <ul class="space-y-1.5">
            <li>Shade Shed: <strong>{{ selectedCamp.hasShadeShed ? 'Verified' : 'Pending' }}</strong></li>
            <li>Water Troughs: <strong>{{ selectedCamp.hasWaterTrough ? 'Verified' : 'Pending' }}</strong></li>
            <li>Veterinary Kit: <strong>{{ selectedCamp.hasVetKit ? 'Available' : 'Missing' }}</strong></li>
            <li>CCTV (Demo): <strong>{{ selectedCamp.hasCctvDemo ? 'Operational (Demo)' : 'Not Installed' }}</strong></li>
          </ul>
        </div>
      </div>
    </SideDrawer>

    <ConfirmDialog
      :open="!!pendingTransition"
      title="Confirm Camp Status Transition"
      :message="`Transition ${pendingTransition?.camp.name} from ${pendingTransition?.camp.status} to ${pendingTransition?.next}?`"
      confirm-label="Transition Status"
      @confirm="confirmCampTransition"
      @cancel="pendingTransition = null"
    />
  </div>
</template>
