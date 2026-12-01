<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDemoStore } from '@/stores/useDemoStore';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import { calculateDaysRemaining } from '@/utils/calculations';
import { formatKg } from '@/utils/format';
import { MapPin, Layers } from 'lucide-vue-next';

const demo = useDemoStore();
const selectedDistrictId = ref<string>('DIST-01');
const selectedTalukaId = ref<string>('ALL');

const selectedDistrict = computed(() =>
  demo.dataset.districts.find((d) => d.id === selectedDistrictId.value)
);

const districtTalukas = computed(() =>
  demo.dataset.talukas.filter((t) => t.districtId === selectedDistrictId.value)
);

const drilldownCamps = computed(() =>
  demo.dataset.camps.filter((c) => {
    if (c.districtId !== selectedDistrictId.value) return false;
    if (selectedTalukaId.value !== 'ALL' && c.talukaId !== selectedTalukaId.value) return false;
    return true;
  })
);

function getDistrictStats(distId: string) {
  const camps = demo.dataset.camps.filter((c) => c.districtId === distId);
  const animals = demo.dataset.animals.filter((a) =>
    camps.some((c) => c.id === a.campId && a.status === 'ADMITTED')
  ).length;
  const lowFodder = demo.dataset.fodderStock.filter((s) => {
    if (!camps.some((c) => c.id === s.campId)) return false;
    const d = calculateDaysRemaining(s);
    return d !== null && d < 3;
  }).length;
  const delayedTrips = demo.dataset.waterTrips.filter(
    (t) => t.districtId === distId && t.isDelayed
  ).length;
  return { campsCount: camps.length, animals, lowFodder, delayedTrips };
}

function getCampFodderKg(campId: string) {
  return demo.dataset.fodderStock
    .filter((s) => s.campId === campId)
    .reduce((sum, s) => sum + s.availableKg, 0);
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#182536] dark:text-white">
          Maharashtra Geographical Monitoring (Schematic Demo)
        </h1>
        <p class="mt-0.5 text-sm text-[#66758A] dark:text-slate-400">
          State → Division → District → Taluka → Village → Camp drilldown with illustrative schematic markers.
        </p>
      </div>
      <span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
        Schematic Map • Synthetic Locations
      </span>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <!-- Schematic SVG Map -->
      <div class="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
        <div class="flex items-center justify-between mb-3">
          <h2 class="text-sm font-bold text-[#182536] dark:text-white flex items-center gap-2">
            <MapPin class="h-4 w-4 text-[#0D9488]" />
            Schematic Maharashtra Relief Map
          </h2>
          <span class="text-[11px] text-[#66758A]">Click marker to drill down</span>
        </div>

        <div class="relative rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#101C2C]">
          <svg
            viewBox="0 0 400 280"
            class="w-full h-64"
            role="img"
            aria-label="Schematic Maharashtra District Map with interactive markers"
          >
            <!-- Abstract schematic outline representing Maharashtra regions -->
            <path
              d="M45,80 L130,45 L250,40 L355,65 L340,145 L270,185 L210,230 L125,245 L75,205 L55,140 Z"
              fill="currentColor"
              class="text-teal-50 dark:text-slate-800/80"
              stroke="#0D9488"
              stroke-width="2"
              stroke-dasharray="4 3"
            />
            <text x="65" y="135" class="fill-slate-400 text-[10px]">Konkan / West (Demo)</text>
            <text x="155" y="125" class="fill-slate-400 text-[10px]">Marathwada</text>
            <text x="255" y="90" class="fill-slate-400 text-[10px]">Vidarbha</text>

            <!-- District Markers -->
            <g
              v-for="d in demo.dataset.districts"
              :key="d.id"
              class="cursor-pointer"
              @click="() => { selectedDistrictId = d.id; selectedTalukaId = 'ALL'; }"
            >
              <circle
                :cx="(d.lngPct / 100) * 400"
                :cy="(d.latPct / 100) * 280"
                :r="selectedDistrictId === d.id ? 18 : 13"
                :fill="d.droughtSeverity === 'SEVERE' ? '#D9534F' : '#F2B84B'"
                fill-opacity="0.22"
              />
              <circle
                :cx="(d.lngPct / 100) * 400"
                :cy="(d.latPct / 100) * 280"
                r="7"
                :fill="d.droughtSeverity === 'SEVERE' ? '#D9534F' : '#0D9488'"
                stroke="#FFFFFF"
                stroke-width="2"
              />
              <text
                :x="(d.lngPct / 100) * 400 + 12"
                :y="(d.latPct / 100) * 280 + 4"
                class="fill-[#182536] dark:fill-white text-[11px] font-bold"
              >
                {{ d.name }}
              </text>
            </g>
          </svg>

          <!-- Legend -->
          <div class="mt-3 flex flex-wrap items-center gap-4 border-t border-slate-200 pt-2.5 text-[11px] text-[#66758A] dark:border-slate-700">
            <span class="inline-flex items-center gap-1.5">
              <span class="h-2.5 w-2.5 rounded-full bg-[#D9534F]" /> Severe Drought / Shortage Alert
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="h-2.5 w-2.5 rounded-full bg-[#0D9488]" /> Moderate / Active Monitoring
            </span>
          </div>
        </div>
      </div>

      <!-- Accessible Table & Hierarchy Drilldown -->
      <div class="lg:col-span-6 space-y-4">
        <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
          <h2 class="text-sm font-bold text-[#182536] dark:text-white mb-3 flex items-center gap-2">
            <Layers class="h-4 w-4 text-[#0D9488]" />
            District Operational Summary (Accessible Table)
          </h2>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="border-b border-slate-200 text-[#66758A] dark:border-slate-700">
                <tr>
                  <th class="py-2 pr-3">District</th>
                  <th class="py-2 pr-3">Severity</th>
                  <th class="py-2 pr-3">Camps</th>
                  <th class="py-2 pr-3">Admitted</th>
                  <th class="py-2">Alerts</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                <tr
                  v-for="d in demo.dataset.districts"
                  :key="d.id"
                  class="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  :class="selectedDistrictId === d.id ? 'bg-teal-50/60 dark:bg-teal-950/30' : ''"
                  @click="() => { selectedDistrictId = d.id; selectedTalukaId = 'ALL'; }"
                >
                  <td class="py-2.5 pr-3 font-semibold">{{ d.name }}</td>
                  <td class="py-2.5 pr-3"><StatusBadge :status="d.droughtSeverity" size="sm" /></td>
                  <td class="py-2.5 pr-3">{{ getDistrictStats(d.id).campsCount }}</td>
                  <td class="py-2.5 pr-3">{{ getDistrictStats(d.id).animals }}</td>
                  <td class="py-2.5 text-[#D9534F] font-medium">
                    {{ getDistrictStats(d.id).lowFodder }} stock •
                    {{ getDistrictStats(d.id).delayedTrips }} tanker
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Taluka & Camp Drilldown -->
        <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 class="text-sm font-bold text-[#182536] dark:text-white">
                {{ selectedDistrict?.name }} → Taluka &amp; Camp Drilldown
              </h3>
              <p class="text-xs text-[#66758A]">{{ selectedDistrict?.division }}</p>
            </div>
            <select
              v-model="selectedTalukaId"
              aria-label="Filter by Taluka"
              class="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
            >
              <option value="ALL">All Talukas</option>
              <option v-for="t in districtTalukas" :key="t.id" :value="t.id">{{ t.name }}</option>
            </select>
          </div>

          <div class="space-y-2">
            <div
              v-for="camp in drilldownCamps"
              :key="camp.id"
              class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 dark:border-slate-700"
            >
              <div>
                <p class="text-xs font-bold text-[#182536] dark:text-white">{{ camp.name }}</p>
                <p class="text-[11px] text-[#66758A]">
                  Code: {{ camp.code }} • Capacity: {{ camp.capacityAnimals }} • Fodder:
                  {{ formatKg(getCampFodderKg(camp.id)) }}
                </p>
              </div>
              <div class="flex items-center gap-2">
                <StatusBadge :status="camp.status" size="sm" />
                <router-link
                  to="/camps"
                  class="text-xs font-semibold text-[#0D9488] hover:underline"
                >
                  Open
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
