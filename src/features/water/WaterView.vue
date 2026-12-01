<script setup lang="ts">
import { ref } from 'vue';
import { useDemoStore } from '@/stores/useDemoStore';
import { useOperationsStore } from '@/stores/useOperationsStore';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import { formatLitres } from '@/utils/format';
import { Droplets, Truck, Navigation, AlertCircle, Plus } from 'lucide-vue-next';

const demo = useDemoStore();
const ops = useOperationsStore();

const reqCampId = ref('CMP-01');
const reqSource = ref('Sina Kolegaon Demo Filling Station');
const reqLitres = ref(12000);
const assignSelections = ref<Record<string, string>>({});

function getCampName(id: string) {
  return demo.dataset.camps.find((c) => c.id === id)?.name || id;
}

function getTankerNumber(id?: string) {
  if (!id) return 'Unassigned';
  return demo.dataset.waterTankers.find((t) => t.id === id)?.vehicleNumber || id;
}

function simulateTelemetryStep(tripId: string) {
  const trip = demo.dataset.waterTrips.find((t) => t.id === tripId);
  if (!trip || trip.status !== 'DISPATCHED') return;
  trip.progressPct = Math.min(100, trip.progressPct + 20);
  if (trip.progressPct >= 100) {
    ops.advanceWaterTrip(trip.id, 'ARRIVED');
  } else {
    demo.persist();
    demo.addToast(`Simulated telemetry: ${trip.id} at ${trip.progressPct}%`, 'info');
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#182536] dark:text-white flex items-center gap-2">
          <Droplets class="h-6 w-6 text-[#0D9488]" />
          JalDoot Water Tanker Management
        </h1>
        <p class="mt-0.5 text-sm text-[#66758A] dark:text-slate-400">
          Tanker fleet dispatch, trip lifecycle, schematic route telemetry, and camp receipt verification.
        </p>
      </div>
      <span class="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
        DEMO / SIMULATED GPS &amp; ETA TELEMETRY
      </span>
    </div>

    <!-- Request Water Form -->
    <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
      <h2 class="text-sm font-bold mb-3 flex items-center gap-2">
        <Plus class="h-4 w-4 text-[#0D9488]" /> Create Water Tanker Request
      </h2>
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
        <select v-model="reqCampId" class="rounded-lg border px-2.5 py-2 dark:bg-[#1D2B3A]">
          <option v-for="c in demo.dataset.camps" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
        <input v-model="reqSource" type="text" class="rounded-lg border px-2.5 py-2 dark:bg-[#1D2B3A]" />
        <input v-model.number="reqLitres" type="number" step="1000" min="5000" class="rounded-lg border px-2.5 py-2 dark:bg-[#1D2B3A]" />
        <button
          type="button"
          class="rounded-lg bg-[#0D9488] px-4 py-2 font-semibold text-white hover:bg-teal-700"
          @click="ops.createWaterRequest(reqCampId, reqSource, reqLitres)"
        >
          Submit &amp; Approve Request
        </button>
      </div>
    </div>

    <!-- Active Trips & Schematic Telemetry -->
    <div class="space-y-4">
      <div
        v-for="trip in demo.dataset.waterTrips"
        :key="trip.id"
        class="rounded-xl border bg-white p-5 shadow-sm dark:bg-[#15202E]"
        :class="trip.isDelayed ? 'border-amber-400' : 'border-slate-200 dark:border-slate-800'"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-mono text-xs font-bold text-[#0D9488]">{{ trip.id }}</span>
              <span
                v-if="trip.isDelayed"
                class="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-bold text-[#D9534F]"
              >
                <AlertCircle class="h-3 w-3" /> Delayed
              </span>
              <span class="text-[11px] text-[#66758A]">(Simulated Route)</span>
            </div>
            <h3 class="text-base font-bold mt-1">{{ trip.sourceName }} → {{ getCampName(trip.campId) }}</h3>
            <p class="text-xs text-[#66758A] mt-0.5">
              Tanker: <strong>{{ getTankerNumber(trip.tankerId) }}</strong> •
              Requested: {{ formatLitres(trip.requestedLitres) }} •
              Dispatched: {{ formatLitres(trip.dispatchedLitres) }} •
              Delivered: {{ trip.actualDeliveredLitres ? formatLitres(trip.actualDeliveredLitres) : 'Pending' }} •
              Est. ETA: {{ trip.scheduledEta }}
            </p>
          </div>
          <StatusBadge :status="trip.status" />
        </div>

        <!-- Schematic Route Progress -->
        <div class="mt-4">
          <div class="flex justify-between text-[11px] text-[#66758A] mb-1">
            <span class="flex items-center gap-1"><Navigation class="h-3 w-3 text-[#0D9488]" /> Simulated GPS Telemetry</span>
            <span>{{ trip.progressPct }}%</span>
          </div>
          <div class="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              class="h-full transition-all duration-300"
              :class="trip.isDelayed ? 'bg-amber-500' : 'bg-[#0D9488]'"
              :style="{ width: `${trip.progressPct}%` }"
            />
          </div>
        </div>

        <!-- Lifecycle Actions -->
        <div class="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
          <template v-if="trip.status === 'APPROVED'">
            <select
              v-model="assignSelections[trip.id]"
              class="rounded-lg border px-2.5 py-1.5 dark:bg-[#1D2B3A]"
            >
              <option :value="undefined">Select Tanker...</option>
              <option v-for="k in demo.dataset.waterTankers" :key="k.id" :value="k.id">
                {{ k.vehicleNumber }} ({{ formatLitres(k.capacityLitres) }})
              </option>
            </select>
            <button
              type="button"
              class="rounded-lg bg-[#0D9488] px-3 py-1.5 font-semibold text-white"
              @click="assignSelections[trip.id] && ops.assignTankerToTrip(trip.id, assignSelections[trip.id])"
            >
              Assign Tanker
            </button>
          </template>
          <button
            v-if="trip.status === 'ASSIGNED'"
            type="button"
            class="rounded-lg bg-[#0D9488] px-3 py-1.5 font-semibold text-white"
            @click="ops.advanceWaterTrip(trip.id, 'DISPATCHED')"
          >
            Dispatch Tanker (Sim)
          </button>
          <button
            v-if="trip.status === 'DISPATCHED'"
            type="button"
            class="rounded-lg border border-[#0D9488] px-3 py-1.5 font-semibold text-[#0D9488] hover:bg-teal-50 dark:hover:bg-teal-950/30"
            @click="simulateTelemetryStep(trip.id)"
          >
            Simulate Route Progress (+20%)
          </button>
          <button
            v-if="trip.status === 'DISPATCHED'"
            type="button"
            class="rounded-lg bg-[#0D9488] px-3 py-1.5 font-semibold text-white"
            @click="ops.advanceWaterTrip(trip.id, 'ARRIVED')"
          >
            Mark Arrived at Camp
          </button>
          <button
            v-if="trip.status === 'ARRIVED'"
            type="button"
            class="rounded-lg bg-[#101C2C] px-3 py-1.5 font-semibold text-white dark:bg-[#0D9488]"
            @click="ops.advanceWaterTrip(trip.id, 'UNLOADED', trip.dispatchedLitres)"
          >
            Confirm Unloaded
          </button>
          <button
            v-if="trip.status === 'UNLOADED'"
            type="button"
            class="rounded-lg bg-[#22A06B] px-3 py-1.5 font-semibold text-white"
            @click="ops.advanceWaterTrip(trip.id, 'RECEIPT_VERIFIED', trip.actualDeliveredLitres)"
          >
            Verify Water Quality &amp; Receipt
          </button>
        </div>
      </div>
    </div>

    <!-- Fleet Cards -->
    <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
      <h2 class="text-sm font-bold mb-3 flex items-center gap-2">
        <Truck class="h-4 w-4 text-[#0D9488]" /> JalDoot Fleet (Demo Vehicles)
      </h2>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div v-for="k in demo.dataset.waterTankers" :key="k.id" class="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
          <div class="flex items-center justify-between">
            <span class="font-mono font-bold">{{ k.vehicleNumber }}</span>
            <StatusBadge :status="k.status" size="sm" />
          </div>
          <p class="mt-1 text-[#66758A]">Capacity: {{ formatLitres(k.capacityLitres) }}</p>
          <p class="text-[#66758A]">Driver: {{ k.driverName }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
