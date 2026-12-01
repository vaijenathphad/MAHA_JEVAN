<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDemoStore } from '@/stores/useDemoStore';
import { useOperationsStore } from '@/stores/useOperationsStore';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import { calculateDaysRemaining } from '@/utils/calculations';
import { formatKg } from '@/utils/format';
import type { FodderType } from '@/types';
import { AlertTriangle, PackagePlus, Send, ArrowRightLeft } from 'lucide-vue-next';

const demo = useDemoStore();
const ops = useOperationsStore();

// Goods Receipt Form
const rcptCampId = ref('CMP-01');
const rcptType = ref<FodderType>('DRY_FODDER');
const rcptQty = ref(2000);
const rcptRef = ref('PO-DEMO-2026-125');

// Issue Fodder Form
const issCampId = ref('CMP-01');
const issFarmerId = ref('FRM-01');
const issType = ref<FodderType>('DRY_FODDER');
const issQty = ref(35);

// Transfer Form
const trfFrom = ref('CMP-02');
const trfTo = ref('CMP-01');
const trfQty = ref(500);

function getCampName(id: string) {
  return demo.dataset.camps.find((c) => c.id === id)?.name || id;
}
function getFarmerName(id: string) {
  return demo.dataset.farmers.find((f) => f.id === id)?.name || id;
}

const thresholdDays = computed(() => demo.activePolicy?.lowStockThresholdDays ?? 3);
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#182536] dark:text-white">
          Fodder Inventory &amp; Distribution
        </h1>
        <p class="mt-0.5 text-sm text-[#66758A] dark:text-slate-400">
          Stock cards, negative-stock guard, goods receipt, camp-to-camp transfers, and farmer distribution ledger.
        </p>
      </div>
      <span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
        Illustrative Ration: {{ demo.activePolicy?.largeAnimalDryFodderKgPerDay }} kg/large •
        {{ demo.activePolicy?.calfDryFodderKgPerDay }} kg/calf
      </span>
    </div>

    <!-- Stock Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="s in demo.dataset.fodderStock"
        :key="s.id"
        class="rounded-xl border bg-white p-4 shadow-sm dark:bg-[#15202E]"
        :class="
          (calculateDaysRemaining(s) ?? 99) < thresholdDays
            ? 'border-[#D9534F] ring-1 ring-red-200 dark:ring-red-900'
            : 'border-slate-200 dark:border-slate-800'
        "
      >
        <div class="flex items-start justify-between gap-2">
          <div>
            <p class="text-xs font-bold text-[#0D9488]">{{ s.fodderType.replace('_', ' ') }}</p>
            <h2 class="text-sm font-bold text-[#182536] dark:text-white">{{ getCampName(s.campId) }}</h2>
          </div>
          <span
            v-if="(calculateDaysRemaining(s) ?? 99) < thresholdDays"
            class="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-bold text-[#D9534F]"
          >
            <AlertTriangle class="h-3 w-3" /> Low Stock
          </span>
        </div>

        <p class="mt-3 text-2xl font-extrabold">{{ formatKg(s.availableKg) }}</p>
        <p class="text-xs text-[#66758A] mt-0.5">
          Est. <strong>{{ calculateDaysRemaining(s) ?? 'N/A' }} days</strong> remaining ({{ s.dailyConsumptionEstKg }} kg/day)
        </p>

        <div class="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-2.5 text-[11px] dark:border-slate-800">
          <div><span class="text-[#66758A] block">Issued</span><strong>{{ s.issuedKg }} kg</strong></div>
          <div><span class="text-[#66758A] block">Reserved</span><strong>{{ s.reservedKg }} kg</strong></div>
          <div><span class="text-[#66758A] block">Spoiled</span><strong>{{ s.spoiledKg }} kg</strong></div>
        </div>
      </div>
    </div>

    <!-- Action Panels -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
      <!-- Goods Receipt -->
      <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#15202E] space-y-3">
        <h3 class="text-sm font-bold flex items-center gap-2">
          <PackagePlus class="h-4 w-4 text-[#0D9488]" /> Receive Shipment
        </h3>
        <select v-model="rcptCampId" class="w-full rounded-lg border px-2.5 py-2 dark:bg-[#1D2B3A]">
          <option v-for="c in demo.dataset.camps" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
        <div class="grid grid-cols-2 gap-2">
          <select v-model="rcptType" class="rounded-lg border px-2.5 py-2 dark:bg-[#1D2B3A]">
            <option value="DRY_FODDER">Dry Fodder</option>
            <option value="GREEN_FODDER">Green Fodder</option>
            <option value="CONCENTRATE">Concentrate</option>
          </select>
          <input v-model.number="rcptQty" type="number" min="50" class="rounded-lg border px-2.5 py-2 dark:bg-[#1D2B3A]" />
        </div>
        <input v-model="rcptRef" type="text" placeholder="PO / Challan Ref" class="w-full rounded-lg border px-2.5 py-2 dark:bg-[#1D2B3A]" />
        <button
          type="button"
          class="w-full rounded-lg bg-[#0D9488] py-2 font-semibold text-white hover:bg-teal-700"
          @click="ops.receiveFodderShipment(rcptCampId, rcptType, rcptQty, rcptRef)"
        >
          Record Goods Receipt
        </button>
      </div>

      <!-- Issue Fodder -->
      <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#15202E] space-y-3">
        <h3 class="text-sm font-bold flex items-center gap-2">
          <Send class="h-4 w-4 text-[#0D9488]" /> Issue Ration to Farmer
        </h3>
        <select v-model="issCampId" class="w-full rounded-lg border px-2.5 py-2 dark:bg-[#1D2B3A]">
          <option v-for="c in demo.dataset.camps" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
        <select v-model="issFarmerId" class="w-full rounded-lg border px-2.5 py-2 dark:bg-[#1D2B3A]">
          <option v-for="f in demo.dataset.farmers" :key="f.id" :value="f.id">{{ f.name }}</option>
        </select>
        <div class="grid grid-cols-2 gap-2">
          <select v-model="issType" class="rounded-lg border px-2.5 py-2 dark:bg-[#1D2B3A]">
            <option value="DRY_FODDER">Dry Fodder</option>
            <option value="GREEN_FODDER">Green Fodder</option>
          </select>
          <input v-model.number="issQty" type="number" min="1" class="rounded-lg border px-2.5 py-2 dark:bg-[#1D2B3A]" />
        </div>
        <button
          type="button"
          class="w-full rounded-lg bg-[#101C2C] py-2 font-semibold text-white hover:bg-[#1D2B3A] dark:bg-[#0D9488]"
          @click="ops.issueFodderToFarmer({ campId: issCampId, farmerId: issFarmerId, fodderType: issType, entitledKg: issQty, issuedKg: issQty })"
        >
          Issue Fodder
        </button>
      </div>

      <!-- Transfer Stock -->
      <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#15202E] space-y-3">
        <h3 class="text-sm font-bold flex items-center gap-2">
          <ArrowRightLeft class="h-4 w-4 text-[#0D9488]" /> Inter-Camp Transfer
        </h3>
        <select v-model="trfFrom" class="w-full rounded-lg border px-2.5 py-2 dark:bg-[#1D2B3A]">
          <option v-for="c in demo.dataset.camps" :key="c.id" :value="c.id">From: {{ c.name }}</option>
        </select>
        <select v-model="trfTo" class="w-full rounded-lg border px-2.5 py-2 dark:bg-[#1D2B3A]">
          <option v-for="c in demo.dataset.camps" :key="c.id" :value="c.id">To: {{ c.name }}</option>
        </select>
        <input v-model.number="trfQty" type="number" min="50" class="w-full rounded-lg border px-2.5 py-2 dark:bg-[#1D2B3A]" />
        <button
          type="button"
          class="w-full rounded-lg border border-slate-300 py-2 font-semibold hover:bg-slate-50 dark:border-slate-700"
          @click="ops.transferFodderBetweenCamps(trfFrom, trfTo, 'DRY_FODDER', trfQty)"
        >
          Transfer Dry Fodder
        </button>
      </div>
    </div>

    <!-- Distributions & Ledger -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
        <h3 class="text-sm font-bold mb-3">Recent Farmer Distributions</h3>
        <div class="space-y-2.5 text-xs">
          <div
            v-for="d in demo.dataset.fodderDistributions"
            :key="d.id"
            class="flex items-center justify-between rounded-lg border border-slate-100 p-3 dark:border-slate-800"
          >
            <div>
              <p class="font-semibold">{{ d.id }} • {{ getFarmerName(d.farmerId) }}</p>
              <p class="text-[#66758A]">
                Issued: {{ d.issuedKg }} kg • Received: {{ d.actualReceivedKg ?? 'Pending' }} kg
              </p>
            </div>
            <StatusBadge :status="d.confirmationStatus" size="sm" />
          </div>
        </div>
      </div>

      <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
        <h3 class="text-sm font-bold mb-3">Stock Ledger</h3>
        <div class="space-y-2 text-xs max-h-72 overflow-y-auto">
          <div
            v-for="l in demo.dataset.fodderLedger"
            :key="l.id"
            class="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800"
          >
            <div>
              <p class="font-semibold">{{ l.action }} ({{ l.quantityKg }} kg)</p>
              <p class="text-[#66758A]">{{ getCampName(l.campId) }} • {{ l.reference }}</p>
            </div>
            <span class="font-mono font-bold text-[#0D9488]">Bal: {{ l.balanceAfterKg }} kg</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
