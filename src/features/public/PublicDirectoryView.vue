<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDemoStore } from '@/stores/useDemoStore';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import { Globe, Tent } from 'lucide-vue-next';

const demo = useDemoStore();
const search = ref('');

const publicCamps = computed(() =>
  demo.dataset.camps.filter(
    (c) =>
      !search.value ||
      c.name.toLowerCase().includes(search.value.toLowerCase()) ||
      c.code.toLowerCase().includes(search.value.toLowerCase())
  )
);

function getDistrictName(id: string) {
  return demo.dataset.districts.find((d) => d.id === id)?.name || id;
}

function getAvailableSlots(campId: string, capacity: number) {
  const admitted = demo.dataset.animals.filter(
    (a) => a.campId === campId && a.status === 'ADMITTED'
  ).length;
  return Math.max(0, capacity - admitted);
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#182536] dark:text-white flex items-center gap-2">
          <Globe class="h-6 w-6 text-[#0D9488]" />
          Public Relief Camp Directory (Demo)
        </h1>
        <p class="mt-0.5 text-sm text-[#66758A] dark:text-slate-400">
          Privacy-safe public transparency view. Personal farmer records, tags, and complaints are never exposed here.
        </p>
      </div>
    </div>

    <input
      v-model="search"
      type="search"
      placeholder="Search camp name or code..."
      class="w-full sm:w-80 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
    />

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="c in publicCamps"
        :key="c.id"
        class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]"
      >
        <div class="flex items-start justify-between gap-2">
          <div class="flex items-center gap-2">
            <Tent class="h-5 w-5 text-[#0D9488]" />
            <div>
              <h2 class="text-sm font-bold">{{ c.name }}</h2>
              <p class="text-xs text-[#66758A]">{{ getDistrictName(c.districtId) }} • {{ c.code }}</p>
            </div>
          </div>
          <StatusBadge :status="c.status" size="sm" />
        </div>

        <div class="mt-4 space-y-1.5 text-xs">
          <p><strong>Illustrative Capacity:</strong> {{ c.capacityAnimals }} animals</p>
          <p><strong>Estimated Availability:</strong> {{ getAvailableSlots(c.id, c.capacityAnimals) }} slots</p>
          <p><strong>Water &amp; Shade:</strong> {{ c.hasShadeShed && c.hasWaterTrough ? 'Available' : 'Under Setup' }}</p>
          <p class="text-[#0D9488] font-medium pt-1">{{ c.publicContactPlaceholder }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
