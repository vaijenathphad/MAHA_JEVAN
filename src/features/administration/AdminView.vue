<script setup lang="ts">
import { ref } from 'vue';
import { useDemoStore } from '@/stores/useDemoStore';
import { useOperationsStore } from '@/stores/useOperationsStore';
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue';
import { formatPaiseToINR } from '@/utils/format';
import { Settings, ShieldCheck } from 'lucide-vue-next';

const demo = useDemoStore();
const ops = useOperationsStore();

const largeKg = ref(demo.activePolicy?.largeAnimalDryFodderKgPerDay ?? 15);
const calfKg = ref(demo.activePolicy?.calfDryFodderKgPerDay ?? 7);
const largePaise = ref(demo.activePolicy?.largeAnimalRatePaisePerDay ?? 10000);
const calfPaise = ref(demo.activePolicy?.calfRatePaisePerDay ?? 5000);
const thresholdDays = ref(demo.activePolicy?.lowStockThresholdDays ?? 3);
const slaHours = ref(demo.activePolicy?.grievanceSlaHours ?? 24);
const note = ref('Updated illustrative demo thresholds.');
const confirmPolicyOpen = ref(false);

function publishPolicy() {
  confirmPolicyOpen.value = false;
  ops.createPolicyVersion({
    largeAnimalDryFodderKgPerDay: largeKg.value,
    calfDryFodderKgPerDay: calfKg.value,
    largeAnimalRatePaisePerDay: largePaise.value,
    calfRatePaisePerDay: calfPaise.value,
    lowStockThresholdDays: thresholdDays.value,
    grievanceSlaHours: slaHours.value,
    note: note.value
  });
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-[#182536] dark:text-white flex items-center gap-2">
        <Settings class="h-6 w-6 text-[#0D9488]" />
        Administration &amp; Policy Configuration
      </h1>
      <p class="mt-0.5 text-sm text-[#66758A] dark:text-slate-400">
        Versioned illustrative ration rates, stock thresholds, SLA configuration, and simulated integration status.
      </p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <!-- New Policy Version Form -->
      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E] space-y-4">
        <h2 class="text-sm font-bold">Publish New Illustrative Policy Version</h2>
        <div class="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label class="block font-medium mb-1">Large Animal Dry Fodder (kg/day)</label>
            <input v-model.number="largeKg" type="number" class="w-full rounded-lg border px-3 py-2 dark:bg-[#1D2B3A]" />
          </div>
          <div>
            <label class="block font-medium mb-1">Calf Dry Fodder (kg/day)</label>
            <input v-model.number="calfKg" type="number" class="w-full rounded-lg border px-3 py-2 dark:bg-[#1D2B3A]" />
          </div>
          <div>
            <label class="block font-medium mb-1">Large Animal Rate (Paise/day)</label>
            <input v-model.number="largePaise" type="number" class="w-full rounded-lg border px-3 py-2 dark:bg-[#1D2B3A]" />
          </div>
          <div>
            <label class="block font-medium mb-1">Calf Rate (Paise/day)</label>
            <input v-model.number="calfPaise" type="number" class="w-full rounded-lg border px-3 py-2 dark:bg-[#1D2B3A]" />
          </div>
          <div>
            <label class="block font-medium mb-1">Low-Stock Alert (Days)</label>
            <input v-model.number="thresholdDays" type="number" class="w-full rounded-lg border px-3 py-2 dark:bg-[#1D2B3A]" />
          </div>
          <div>
            <label class="block font-medium mb-1">Grievance SLA (Hours)</label>
            <input v-model.number="slaHours" type="number" class="w-full rounded-lg border px-3 py-2 dark:bg-[#1D2B3A]" />
          </div>
        </div>
        <input v-model="note" type="text" placeholder="Version change note..." class="w-full rounded-lg border px-3 py-2 text-xs dark:bg-[#1D2B3A]" />
        <button
          type="button"
          class="rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
          @click="confirmPolicyOpen = true"
        >
          Publish New Policy Version
        </button>
      </div>

      <!-- Policy Version History & Simulated Integrations -->
      <div class="space-y-4">
        <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
          <h2 class="text-sm font-bold mb-3">Policy Version History (Non-Destructive)</h2>
          <div class="space-y-2 text-xs">
            <div
              v-for="p in [...demo.dataset.policies].reverse()"
              :key="p.id"
              class="rounded-lg border border-slate-100 p-3 dark:border-slate-800"
            >
              <div class="flex justify-between font-bold">
                <span class="text-[#0D9488]">{{ p.version }}</span>
                <span class="text-[#66758A]">Effective {{ p.effectiveFrom }}</span>
              </div>
              <p class="mt-1">
                Ration: {{ p.largeAnimalDryFodderKgPerDay }}/{{ p.calfDryFodderKgPerDay }} kg •
                Rates: {{ formatPaiseToINR(p.largeAnimalRatePaisePerDay) }} / {{ formatPaiseToINR(p.calfRatePaisePerDay) }}
              </p>
              <p class="text-[#66758A] mt-0.5">{{ p.note }}</p>
            </div>
          </div>
        </div>

        <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
          <h2 class="text-sm font-bold mb-2 flex items-center gap-2">
            <ShieldCheck class="h-4 w-4 text-amber-500" /> External Integrations (Simulated)
          </h2>
          <ul class="space-y-1.5 text-xs text-[#66758A]">
            <li>• Aadhaar / e-KYC: <strong class="text-amber-600">SIMULATED MASKED DEMO ONLY</strong></li>
            <li>• PFMS / Treasury Payment Gateway: <strong class="text-amber-600">MOCK PAYMENT ONLY</strong></li>
            <li>• JalDoot GPS Telemetry: <strong class="text-amber-600">SIMULATED ROUTE PROGRESS</strong></li>
            <li>• SMS / Marathi Voice Alerts: <strong class="text-amber-600">LOCAL TOAST / PLACEHOLDER</strong></li>
          </ul>
        </div>
      </div>
    </div>

    <ConfirmDialog
      :open="confirmPolicyOpen"
      title="Publish New Policy Version?"
      message="Historical claims will retain their original policy version reference. Only new calculations will use the new illustrative version."
      confirm-label="Publish Version"
      @confirm="publishPolicy"
      @cancel="confirmPolicyOpen = false"
    />
  </div>
</template>
