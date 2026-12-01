<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDemoStore } from '@/stores/useDemoStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { useOperationsStore } from '@/stores/useOperationsStore';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import type { DeliveryConfirmationStatus, GrievanceSeverity } from '@/types';
import { PawPrint, Wheat, Droplets, MessageSquarePlus, FilePlus2 } from 'lucide-vue-next';

const demo = useDemoStore();
const auth = useAuthStore();
const ops = useOperationsStore();

const activeFarmerId = computed(() => auth.currentUser?.farmerId || 'FRM-01');
const farmer = computed(() =>
  demo.dataset.farmers.find((f) => f.id === activeFarmerId.value) || demo.dataset.farmers[0]
);
const myAnimals = computed(() =>
  demo.dataset.animals.filter((a) => a.farmerId === farmer.value.id)
);
const myApps = computed(() =>
  demo.dataset.applications.filter((a) => a.farmerId === farmer.value.id)
);
const myDistributions = computed(() =>
  demo.dataset.fodderDistributions.filter((d) => d.farmerId === farmer.value.id)
);
const myGrievances = computed(() =>
  demo.dataset.grievances.filter((g) => g.farmerId === farmer.value.id)
);

// New Application Form
const newAppCampId = ref('CMP-01');
const newAppCount = ref(1);
const newAppNote = ref('');
const appError = ref('');

function handleSubmitApp() {
  if (newAppCount.value < 1) {
    appError.value = 'Please enter at least 1 animal.';
    return;
  }
  appError.value = '';
  ops.submitApplication({
    farmerId: farmer.value.id,
    preferredCampId: newAppCampId.value,
    animalCount: newAppCount.value,
    note: newAppNote.value
  });
  newAppNote.value = '';
}

// Delivery Confirmation Form
const confirmDistId = ref<string | null>(null);
const confirmStatus = ref<DeliveryConfirmationStatus>('FULLY_RECEIVED');
const confirmQty = ref(35);
const confirmNote = ref('');

function openConfirm(distId: string, issuedKg: number) {
  confirmDistId.value = distId;
  confirmQty.value = issuedKg;
  confirmStatus.value = 'FULLY_RECEIVED';
  confirmNote.value = '';
}

function submitDeliveryConfirmation() {
  if (!confirmDistId.value) return;
  ops.confirmFodderDelivery(
    confirmDistId.value,
    confirmStatus.value,
    confirmQty.value,
    confirmNote.value
  );
  confirmDistId.value = null;
}

// Grievance Form
const grvTitle = ref('');
const grvCategory = ref<'FODDER_QUALITY' | 'FODDER_SHORTAGE' | 'WATER_SHORTAGE' | 'VETERINARY_CARE' | 'RECORD_CORRECTION'>('WATER_SHORTAGE');
const grvSeverity = ref<GrievanceSeverity>('MEDIUM');
const grvDesc = ref('');
const grvMarathi = ref('');

function handleSubmitGrievance() {
  if (!grvTitle.value.trim() || !grvDesc.value.trim()) {
    demo.addToast('Please fill in grievance title and description', 'error');
    return;
  }
  ops.submitGrievance({
    farmerId: farmer.value.id,
    campId: myAnimals.value[0]?.campId || 'CMP-01',
    category: grvCategory.value,
    severity: grvSeverity.value,
    title: grvTitle.value,
    description: grvDesc.value,
    marathiNote: grvMarathi.value || undefined
  });
  grvTitle.value = '';
  grvDesc.value = '';
  grvMarathi.value = '';
}
</script>

<template>
  <div class="space-y-6 max-w-4xl mx-auto">
    <!-- Farmer Header Card -->
    <div class="rounded-2xl bg-gradient-to-r from-[#101C2C] to-[#1D2B3A] p-5 text-white shadow-lg">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span class="text-[11px] font-semibold uppercase tracking-wider text-teal-300">
            {{ demo.t.farmerPortal.welcome }} • {{ farmer.maskedIdRef }}
          </span>
          <h1 class="mt-1 text-xl font-bold">{{ farmer.name }} ({{ farmer.marathiName }})</h1>
          <p class="text-xs text-slate-300 mt-0.5">
            Phone: {{ farmer.phoneMasked }} • Category: {{ farmer.category.replace('_', ' ') }}
          </p>
        </div>
        <StatusBadge :status="farmer.kycDemoStatus" />
      </div>
    </div>

    <!-- Quick Summary Strip -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
        <div class="flex items-center gap-2 text-xs font-semibold text-[#66758A]">
          <PawPrint class="h-4 w-4 text-[#0D9488]" />
          {{ demo.t.farmerPortal.myAnimals }}
        </div>
        <p class="mt-2 text-2xl font-bold">{{ myAnimals.length }}</p>
      </div>
      <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
        <div class="flex items-center gap-2 text-xs font-semibold text-[#66758A]">
          <Wheat class="h-4 w-4 text-amber-500" />
          {{ demo.t.farmerPortal.todayEntitled }}
        </div>
        <p class="mt-2 text-2xl font-bold">
          {{ myDistributions[0]?.entitledKg || 0 }} kg
        </p>
      </div>
      <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
        <div class="flex items-center gap-2 text-xs font-semibold text-[#66758A]">
          <Droplets class="h-4 w-4 text-[#0D9488]" />
          {{ demo.t.farmerPortal.waterStatus }}
        </div>
        <p class="mt-2 text-sm font-bold text-amber-600">
          Tanker MH-25-DEMO-402 In Transit (Est. +45m)
        </p>
      </div>
    </div>

    <!-- Fodder Delivery Confirmation & Dispute -->
    <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
      <h2 class="text-base font-bold text-[#182536] dark:text-white mb-3">
        {{ demo.t.farmerPortal.confirmDelivery }}
      </h2>
      <div class="space-y-3">
        <div
          v-for="dist in myDistributions"
          :key="dist.id"
          class="rounded-lg border border-slate-200 p-4 dark:border-slate-700"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p class="text-sm font-bold">
                {{ dist.date }} • {{ dist.fodderType.replace('_', ' ') }} ({{ dist.issuedKg }} kg issued)
              </p>
              <p class="text-xs text-[#66758A]">
                Entitled: {{ dist.entitledKg }} kg • Actual Received: {{ dist.actualReceivedKg ?? 'Pending' }} kg
              </p>
              <p v-if="dist.disputeNote" class="mt-1 text-xs text-[#D9534F]">
                Dispute: {{ dist.disputeNote }}
                <span v-if="dist.linkedGrievanceId">(Linked: {{ dist.linkedGrievanceId }})</span>
              </p>
            </div>
            <div class="flex items-center gap-2">
              <StatusBadge :status="dist.confirmationStatus" />
              <button
                type="button"
                class="rounded-lg bg-[#0D9488] px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                @click="openConfirm(dist.id, dist.issuedKg)"
              >
                Update / Confirm
              </button>
            </div>
          </div>

          <div
            v-if="confirmDistId === dist.id"
            class="mt-4 border-t border-slate-200 pt-4 space-y-3 dark:border-slate-700"
          >
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-medium mb-1">Delivery Status</label>
                <select
                  v-model="confirmStatus"
                  class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
                >
                  <option value="FULLY_RECEIVED">{{ demo.t.farmerPortal.receivedStatus.FULLY_RECEIVED }}</option>
                  <option value="PARTIALLY_RECEIVED">{{ demo.t.farmerPortal.receivedStatus.PARTIALLY_RECEIVED }}</option>
                  <option value="NOT_RECEIVED">{{ demo.t.farmerPortal.receivedStatus.NOT_RECEIVED }}</option>
                  <option value="POOR_QUALITY">{{ demo.t.farmerPortal.receivedStatus.POOR_QUALITY }}</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-medium mb-1">Actual Received Quantity (kg)</label>
                <input
                  v-model.number="confirmQty"
                  type="number"
                  min="0"
                  class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
                />
              </div>
            </div>
            <div>
              <label class="block text-xs font-medium mb-1">Notes / Dispute Reason (optional)</label>
              <input
                v-model="confirmNote"
                type="text"
                placeholder="e.g., 22 kg received instead of 35 kg..."
                class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
              />
            </div>
            <div class="flex gap-2">
              <button
                type="button"
                class="rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white"
                @click="submitDeliveryConfirmation"
              >
                Save Confirmation
              </button>
              <button
                type="button"
                class="rounded-lg border border-slate-300 px-4 py-2 text-xs"
                @click="confirmDistId = null"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- My Animals -->
    <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
      <h2 class="text-base font-bold text-[#182536] dark:text-white mb-3">
        {{ demo.t.farmerPortal.myAnimals }}
      </h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          v-for="a in myAnimals"
          :key="a.id"
          class="rounded-lg border border-slate-200 p-3.5 dark:border-slate-700"
        >
          <div class="flex items-center justify-between">
            <span class="font-mono text-xs font-bold text-[#0D9488]">Tag #{{ a.tagNumber }} (Demo)</span>
            <StatusBadge :status="a.status" size="sm" />
          </div>
          <p class="mt-1 text-sm font-semibold">{{ a.species }} — {{ a.breed }}</p>
          <p class="text-xs text-[#66758A]">Age: {{ a.ageYears }} yrs • Weight: {{ a.weightKg }} kg</p>
        </div>
      </div>
    </div>

    <!-- Submit New Application & Raise Grievance -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
        <h2 class="text-sm font-bold flex items-center gap-2 mb-3">
          <FilePlus2 class="h-4 w-4 text-[#0D9488]" />
          {{ demo.t.farmerPortal.newApplication }}
        </h2>
        <div class="space-y-3">
          <div>
            <label class="block text-xs font-medium mb-1">Preferred Relief Camp</label>
            <select
              v-model="newAppCampId"
              class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
            >
              <option v-for="c in demo.dataset.camps" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium mb-1">Number of Animals</label>
            <input
              v-model.number="newAppCount"
              type="number"
              min="1"
              class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
            />
          </div>
          <div>
            <label class="block text-xs font-medium mb-1">Note</label>
            <input
              v-model="newAppNote"
              type="text"
              placeholder="Optional remarks..."
              class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
            />
          </div>
          <p v-if="appError" class="text-xs text-[#D9534F]">{{ appError }}</p>
          <button
            type="button"
            class="w-full rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            @click="handleSubmitApp"
          >
            Submit Application
          </button>
        </div>

        <div class="mt-4 border-t border-slate-200 pt-3 space-y-2 dark:border-slate-700">
          <p class="text-xs font-semibold text-[#66758A]">Recent Applications</p>
          <div v-for="app in myApps" :key="app.id" class="flex items-center justify-between text-xs">
            <span>{{ app.id }} ({{ app.animalCount }} animals)</span>
            <StatusBadge :status="app.status" size="sm" />
          </div>
        </div>
      </div>

      <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
        <h2 class="text-sm font-bold flex items-center gap-2 mb-3">
          <MessageSquarePlus class="h-4 w-4 text-[#0D9488]" />
          {{ demo.t.farmerPortal.raiseGrievance }}
        </h2>
        <div class="space-y-3">
          <div class="grid grid-cols-2 gap-2">
            <select
              v-model="grvCategory"
              aria-label="Grievance Category"
              class="rounded-lg border border-slate-300 px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
            >
              <option value="WATER_SHORTAGE">Water Shortage</option>
              <option value="FODDER_SHORTAGE">Fodder Shortage</option>
              <option value="FODDER_QUALITY">Fodder Quality</option>
              <option value="VETERINARY_CARE">Veterinary Care</option>
              <option value="RECORD_CORRECTION">Record Correction</option>
            </select>
            <select
              v-model="grvSeverity"
              aria-label="Severity"
              class="rounded-lg border border-slate-300 px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
          <input
            v-model="grvTitle"
            type="text"
            placeholder="Brief complaint title..."
            class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
          />
          <textarea
            v-model="grvDesc"
            rows="2"
            placeholder="Describe the issue..."
            class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
          />
          <input
            v-model="grvMarathi"
            type="text"
            placeholder="मराठी टीप (ऐच्छिक)"
            class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
          />
          <button
            type="button"
            class="w-full rounded-lg bg-[#101C2C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D2B3A] dark:bg-[#0D9488]"
            @click="handleSubmitGrievance"
          >
            Submit Grievance
          </button>
        </div>

        <div class="mt-4 border-t border-slate-200 pt-3 space-y-2 dark:border-slate-700">
          <p class="text-xs font-semibold text-[#66758A]">My Grievances</p>
          <div v-for="g in myGrievances" :key="g.id" class="flex items-center justify-between text-xs">
            <span class="truncate pr-2">{{ g.id }} — {{ g.title }}</span>
            <StatusBadge :status="g.status" size="sm" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
