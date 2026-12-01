<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDemoStore } from '@/stores/useDemoStore';
import StatusBadge from '@/components/ui/StatusBadge.vue';

const demo = useDemoStore();
const search = ref('');

const filteredFarmers = computed(() =>
  demo.dataset.farmers.filter(
    (f) =>
      !search.value ||
      f.name.toLowerCase().includes(search.value.toLowerCase()) ||
      f.maskedIdRef.toLowerCase().includes(search.value.toLowerCase())
  )
);

function getDistrictName(id: string) {
  return demo.dataset.districts.find((d) => d.id === id)?.name || id;
}

function getAnimalCount(farmerId: string) {
  return demo.dataset.animals.filter((a) => a.farmerId === farmerId).length;
}
</script>

<template>
  <div class="space-y-5">
    <div>
      <h1 class="text-2xl font-bold text-[#182536] dark:text-white">Farmers &amp; Households</h1>
      <p class="mt-0.5 text-sm text-[#66758A] dark:text-slate-400">
        Fictional beneficiary households with masked demo identity references. Never stores real Aadhaar data.
      </p>
    </div>

    <input
      v-model="search"
      type="search"
      placeholder="Search farmer name or masked ID..."
      class="w-full sm:w-80 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
    />

    <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
      <table class="w-full text-left text-xs">
        <thead class="border-b border-slate-200 bg-slate-50 text-[#66758A] dark:border-slate-800 dark:bg-slate-900/50">
          <tr>
            <th class="px-4 py-3">Farmer Name</th>
            <th class="px-4 py-3">Masked ID Ref</th>
            <th class="px-4 py-3">District</th>
            <th class="px-4 py-3">Category</th>
            <th class="px-4 py-3">Land (Acres)</th>
            <th class="px-4 py-3">Animals</th>
            <th class="px-4 py-3">KYC Demo</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
          <tr v-for="f in filteredFarmers" :key="f.id">
            <td class="px-4 py-3 font-semibold">{{ f.name }}</td>
            <td class="px-4 py-3 font-mono text-[#66758A]">{{ f.maskedIdRef }}</td>
            <td class="px-4 py-3">{{ getDistrictName(f.districtId) }}</td>
            <td class="px-4 py-3">{{ f.category.replace('_', ' ') }}</td>
            <td class="px-4 py-3">{{ f.landHoldingAcres }}</td>
            <td class="px-4 py-3 font-bold">{{ getAnimalCount(f.id) }}</td>
            <td class="px-4 py-3"><StatusBadge :status="f.kycDemoStatus" size="sm" /></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
