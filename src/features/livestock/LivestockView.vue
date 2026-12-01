<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDemoStore } from '@/stores/useDemoStore';
import { useOperationsStore } from '@/stores/useOperationsStore';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import SideDrawer from '@/components/ui/SideDrawer.vue';
import type { Animal, VetRecord } from '@/types';
import { Plus, Stethoscope } from 'lucide-vue-next';

const demo = useDemoStore();
const ops = useOperationsStore();

const search = ref('');
const statusFilter = ref('ALL');
const selectedAnimal = ref<Animal | null>(null);
const showRegisterModal = ref(false);

// Register Animal Form
const regFarmerId = ref('FRM-01');
const regCampId = ref('CMP-01');
const regSpecies = ref<Animal['species']>('COW');
const regBreed = ref('Deoni');
const regAge = ref(4);
const regSex = ref<'F' | 'M'>('F');
const regWeight = ref(360);

// Vet Record Form
const vetType = ref<VetRecord['type']>('EXAMINATION');
const vetFindings = ref('');
const vetTreatment = ref('');

const filteredAnimals = computed(() =>
  demo.dataset.animals.filter((a) => {
    const matchSearch =
      !search.value ||
      a.tagNumber.includes(search.value) ||
      a.breed.toLowerCase().includes(search.value.toLowerCase());
    const matchStatus = statusFilter.value === 'ALL' || a.status === statusFilter.value;
    return matchSearch && matchStatus;
  })
);

function handleRegister() {
  ops.registerAnimal({
    farmerId: regFarmerId.value,
    campId: regCampId.value,
    species: regSpecies.value,
    breed: regBreed.value,
    ageYears: regAge.value,
    sex: regSex.value,
    weightKg: regWeight.value
  });
  showRegisterModal.value = false;
}

function handleAddVetRecord() {
  if (!selectedAnimal.value || !vetFindings.value.trim()) {
    demo.addToast('Please enter clinical findings', 'error');
    return;
  }
  ops.addVetRecord(selectedAnimal.value.id, {
    type: vetType.value,
    findings: vetFindings.value,
    treatmentNote: vetTreatment.value || 'Recorded by demo veterinarian.'
  });
  vetFindings.value = '';
  vetTreatment.value = '';
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#182536] dark:text-white">
          Livestock Registry &amp; Veterinary Services
        </h1>
        <p class="mt-0.5 text-sm text-[#66758A] dark:text-slate-400">
          Fictional 12-digit demonstration tags, admission/isolation status, and veterinary examination records.
        </p>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
        @click="showRegisterModal = !showRegisterModal"
      >
        <Plus class="h-4 w-4" /> Register Fictional Animal
      </button>
    </div>

    <!-- Register Animal Form -->
    <div
      v-if="showRegisterModal"
      class="rounded-xl border border-teal-200 bg-teal-50/40 p-4 dark:border-teal-800 dark:bg-teal-950/20"
    >
      <h2 class="text-sm font-bold mb-3">Register New Animal (Demo 12-Digit Tag)</h2>
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
        <select v-model="regFarmerId" class="rounded-lg border px-2.5 py-2 dark:bg-[#1D2B3A]">
          <option v-for="f in demo.dataset.farmers" :key="f.id" :value="f.id">{{ f.name }}</option>
        </select>
        <select v-model="regCampId" class="rounded-lg border px-2.5 py-2 dark:bg-[#1D2B3A]">
          <option v-for="c in demo.dataset.camps" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
        <select v-model="regSpecies" class="rounded-lg border px-2.5 py-2 dark:bg-[#1D2B3A]">
          <option value="COW">Cow</option>
          <option value="BUFFALO">Buffalo</option>
          <option value="CALF">Calf</option>
          <option value="BULLOCK">Bullock</option>
        </select>
        <input v-model="regBreed" type="text" placeholder="Breed" class="rounded-lg border px-2.5 py-2 dark:bg-[#1D2B3A]" />
      </div>
      <div class="mt-3 flex gap-2">
        <button
          type="button"
          class="rounded-lg bg-[#0D9488] px-4 py-1.5 text-xs font-semibold text-white"
          @click="handleRegister"
        >
          Save Animal
        </button>
        <button
          type="button"
          class="rounded-lg border border-slate-300 px-4 py-1.5 text-xs"
          @click="showRegisterModal = false"
        >
          Cancel
        </button>
      </div>
    </div>

    <!-- Search & Filter -->
    <div class="flex flex-wrap gap-3">
      <input
        v-model="search"
        type="search"
        placeholder="Search 12-digit demo tag or breed..."
        class="w-full sm:w-72 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
      />
      <select
        v-model="statusFilter"
        class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
      >
        <option value="ALL">All Statuses</option>
        <option value="ADMITTED">Admitted</option>
        <option value="PENDING_ADMISSION">Pending Admission</option>
        <option value="ISOLATION">Isolation</option>
        <option value="DISCHARGED">Discharged</option>
      </select>
    </div>

    <!-- Table -->
    <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
      <table class="w-full text-left text-xs">
        <thead class="border-b border-slate-200 bg-slate-50 text-[#66758A] dark:border-slate-800 dark:bg-slate-900/50">
          <tr>
            <th class="px-4 py-3">Demo Tag (12-digit)</th>
            <th class="px-4 py-3">Species &amp; Breed</th>
            <th class="px-4 py-3">Category</th>
            <th class="px-4 py-3">Weight</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3">Vet Records</th>
            <th class="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
          <tr v-for="a in filteredAnimals" :key="a.id">
            <td class="px-4 py-3 font-mono font-bold text-[#0D9488]">{{ a.tagNumber }}</td>
            <td class="px-4 py-3">{{ a.species }} • {{ a.breed }} ({{ a.ageYears }}y)</td>
            <td class="px-4 py-3">{{ a.category.replace('_', ' ') }}</td>
            <td class="px-4 py-3">{{ a.weightKg }} kg</td>
            <td class="px-4 py-3"><StatusBadge :status="a.status" size="sm" /></td>
            <td class="px-4 py-3">{{ a.vetRecords.length }} entries</td>
            <td class="px-4 py-3 text-right">
              <button
                type="button"
                class="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
                @click="selectedAnimal = a"
              >
                <Stethoscope class="h-3.5 w-3.5 text-[#0D9488]" /> Vet / Manage
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Vet & Admission Drawer -->
    <SideDrawer
      :open="!!selectedAnimal"
      :title="`Animal Tag #${selectedAnimal?.tagNumber || ''} (Demo)`"
      :subtitle="`${selectedAnimal?.species || ''} — ${selectedAnimal?.breed || ''}`"
      @close="selectedAnimal = null"
    >
      <div v-if="selectedAnimal" class="space-y-5 text-xs">
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="rounded-md bg-[#22A06B] px-3 py-1.5 font-semibold text-white"
            @click="ops.updateAnimalStatus(selectedAnimal.id, 'ADMITTED')"
          >
            Admit
          </button>
          <button
            type="button"
            class="rounded-md bg-[#F2B84B] px-3 py-1.5 font-semibold text-slate-900"
            @click="ops.updateAnimalStatus(selectedAnimal.id, 'ISOLATION')"
          >
            Move to Isolation
          </button>
          <button
            type="button"
            class="rounded-md border border-slate-300 px-3 py-1.5 font-semibold"
            @click="ops.updateAnimalStatus(selectedAnimal.id, 'DISCHARGED')"
          >
            Discharge
          </button>
        </div>

        <div class="border-t border-slate-200 pt-4 space-y-3 dark:border-slate-800">
          <p class="font-bold text-sm">Record Veterinary Entry (Authorized Demo Vet)</p>
          <select v-model="vetType" class="w-full rounded-lg border px-3 py-2 dark:bg-[#1D2B3A]">
            <option value="EXAMINATION">Clinical Examination</option>
            <option value="VACCINATION">Vaccination</option>
            <option value="TREATMENT">Treatment</option>
            <option value="HEALTH_CERTIFICATE">Demo Health Certificate</option>
            <option value="MORTALITY_VERIFICATION">Mortality Verification</option>
          </select>
          <textarea
            v-model="vetFindings"
            rows="2"
            placeholder="Clinical findings entered by demo vet..."
            class="w-full rounded-lg border px-3 py-2 dark:bg-[#1D2B3A]"
          />
          <input
            v-model="vetTreatment"
            type="text"
            placeholder="Treatment / certificate note..."
            class="w-full rounded-lg border px-3 py-2 dark:bg-[#1D2B3A]"
          />
          <button
            type="button"
            class="rounded-lg bg-[#0D9488] px-4 py-2 font-semibold text-white"
            @click="handleAddVetRecord"
          >
            Save Veterinary Record
          </button>
        </div>

        <div class="border-t border-slate-200 pt-4 space-y-2 dark:border-slate-800">
          <p class="font-bold">Clinical History</p>
          <p v-if="selectedAnimal.vetRecords.length === 0" class="text-[#66758A]">No records yet.</p>
          <div
            v-for="r in selectedAnimal.vetRecords"
            :key="r.id"
            class="rounded-lg border border-slate-200 p-3 dark:border-slate-700"
          >
            <div class="flex justify-between font-semibold">
              <span>{{ r.type.replace('_', ' ') }}</span>
              <span class="text-[#66758A]">{{ r.date }}</span>
            </div>
            <p class="mt-1">{{ r.findings }}</p>
            <p class="mt-0.5 text-[#66758A]">{{ r.treatmentNote }} — {{ r.vetName }}</p>
          </div>
        </div>
      </div>
    </SideDrawer>
  </div>
</template>
