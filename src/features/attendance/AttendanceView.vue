<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDemoStore } from '@/stores/useDemoStore';
import { useOperationsStore } from '@/stores/useOperationsStore';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import type { AttendanceSession } from '@/types';
import { QrCode, CheckCircle2 } from 'lucide-vue-next';

const demo = useDemoStore();
const ops = useOperationsStore();

const campId = ref('CMP-01');
const session = ref<AttendanceSession>('MORNING');
const selectedAnimalId = ref('ANM-01');

const campAnimals = computed(() =>
  demo.dataset.animals.filter((a) => a.campId === campId.value && a.status === 'ADMITTED')
);

const filteredRecords = computed(() =>
  demo.dataset.attendance.filter((r) => r.campId === campId.value && r.session === session.value)
);

function getTagNumber(animalId: string) {
  return demo.dataset.animals.find((a) => a.id === animalId)?.tagNumber || animalId;
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#182536] dark:text-white">
          Attendance &amp; Animal Welfare
        </h1>
        <p class="mt-0.5 text-sm text-[#66758A] dark:text-slate-400">
          Daily session register with simulated QR scan, manual entry, duplicate warnings, and supervisor verification.
        </p>
      </div>
      <span class="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-medium text-amber-800 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300">
        QR Scan is a Demo Simulation
      </span>
    </div>

    <!-- Controls -->
    <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end text-xs">
        <div>
          <label class="block font-medium mb-1">Relief Camp</label>
          <select v-model="campId" class="w-full rounded-lg border px-3 py-2 dark:bg-[#1D2B3A]">
            <option v-for="c in demo.dataset.camps" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
        <div>
          <label class="block font-medium mb-1">Session</label>
          <select v-model="session" class="w-full rounded-lg border px-3 py-2 dark:bg-[#1D2B3A]">
            <option value="MORNING">Morning Session</option>
            <option value="EVENING">Evening Session</option>
          </select>
        </div>
        <div>
          <label class="block font-medium mb-1">Admitted Animal Tag</label>
          <select v-model="selectedAnimalId" class="w-full rounded-lg border px-3 py-2 dark:bg-[#1D2B3A]">
            <option v-for="a in campAnimals" :key="a.id" :value="a.id">
              {{ a.tagNumber }} ({{ a.species }})
            </option>
          </select>
        </div>
        <div class="flex gap-2">
          <button
            type="button"
            class="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0D9488] px-3 py-2 font-semibold text-white hover:bg-teal-700"
            @click="ops.recordAttendance({ campId, animalId: selectedAnimalId, session, method: 'QR_SIMULATION' })"
          >
            <QrCode class="h-3.5 w-3.5" /> Simulate QR
          </button>
          <button
            type="button"
            class="rounded-lg border border-slate-300 px-3 py-2 font-semibold hover:bg-slate-50 dark:border-slate-700"
            @click="ops.recordAttendance({ campId, animalId: selectedAnimalId, session, method: 'MANUAL' })"
          >
            Manual
          </button>
        </div>
      </div>
    </div>

    <!-- Attendance Table -->
    <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
      <table class="w-full text-left text-xs">
        <thead class="border-b border-slate-200 bg-slate-50 text-[#66758A] dark:border-slate-800 dark:bg-slate-900/50">
          <tr>
            <th class="px-4 py-3">ID</th>
            <th class="px-4 py-3">Date &amp; Time</th>
            <th class="px-4 py-3">Animal Tag</th>
            <th class="px-4 py-3">Method</th>
            <th class="px-4 py-3">Flags</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3 text-right">Verify</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
          <tr v-for="r in filteredRecords" :key="r.id">
            <td class="px-4 py-3 font-mono">{{ r.id }}</td>
            <td class="px-4 py-3">{{ r.date }} • {{ r.recordedAt }}</td>
            <td class="px-4 py-3 font-mono font-semibold text-[#0D9488]">{{ getTagNumber(r.animalId) }}</td>
            <td class="px-4 py-3">{{ r.method.replace('_', ' ') }}</td>
            <td class="px-4 py-3">
              <span v-if="r.duplicateFlag" class="text-[#D9534F] font-semibold">Duplicate Warning</span>
              <span v-else-if="r.lateFlag" class="text-amber-600 font-semibold">Late Entry</span>
              <span v-else class="text-[#66758A]">Normal</span>
            </td>
            <td class="px-4 py-3"><StatusBadge :status="r.status" size="sm" /></td>
            <td class="px-4 py-3 text-right">
              <button
                v-if="r.status !== 'VERIFIED'"
                type="button"
                class="inline-flex items-center gap-1 rounded-md bg-[#22A06B] px-2.5 py-1 text-white font-semibold"
                @click="ops.verifyAttendance(r.id)"
              >
                <CheckCircle2 class="h-3.5 w-3.5" /> Verify
              </button>
              <span v-else class="text-[#66758A]">Verified</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
