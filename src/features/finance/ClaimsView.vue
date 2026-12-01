<script setup lang="ts">
import { ref } from 'vue';
import { useDemoStore } from '@/stores/useDemoStore';
import { useOperationsStore } from '@/stores/useOperationsStore';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue';
import type { Claim } from '@/types';
import { formatPaiseToINR } from '@/utils/format';
import { IndianRupee, Download } from 'lucide-vue-next';

const demo = useDemoStore();
const ops = useOperationsStore();

const mockPayClaim = ref<Claim | null>(null);

function getCampName(id: string) {
  return demo.dataset.camps.find((c) => c.id === id)?.name || id;
}

function confirmMockPayment() {
  if (!mockPayClaim.value) return;
  ops.advanceClaimStatus(mockPayClaim.value.id, 'PAID');
  mockPayClaim.value = null;
}

function exportClaimReport(c: Claim) {
  const blob = new Blob(
    [JSON.stringify({ notice: 'DEMO ONLY - ILLUSTRATIVE CLAIM REPORT', claim: c }, null, 2)],
    { type: 'application/json' }
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${c.id}-demo-report.json`;
  a.click();
  URL.revokeObjectURL(url);
  demo.addToast(`Exported ${c.id} report`, 'success');
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#182536] dark:text-white flex items-center gap-2">
          <IndianRupee class="h-6 w-6 text-[#0D9488]" />
          Claims &amp; Finance (Illustrative Demo)
        </h1>
        <p class="mt-0.5 text-sm text-[#66758A] dark:text-slate-400">
          Maker-checker verification, deterministic integer-paise arithmetic, sanctioning, and simulated mock payments.
        </p>
      </div>
      <span class="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
        MOCK PAYMENT / DEMO ONLY — No Real Funds Transferred
      </span>
    </div>

    <div class="space-y-4">
      <div
        v-for="c in demo.dataset.claims"
        :key="c.id"
        class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#15202E]"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-mono text-xs font-bold text-[#0D9488]">{{ c.id }}</span>
              <span class="text-xs text-[#66758A]">• {{ c.periodLabel }} • {{ c.policyVersion }}</span>
            </div>
            <h2 class="text-base font-bold mt-0.5">{{ getCampName(c.campId) }}</h2>
            <p class="text-xs text-[#66758A] mt-0.5">{{ c.attendanceEvidenceSummary }}</p>
          </div>
          <div class="flex items-center gap-2">
            <StatusBadge :status="c.status" />
            <button
              type="button"
              class="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs hover:bg-slate-50 dark:border-slate-700"
              @click="exportClaimReport(c)"
            >
              <Download class="h-3.5 w-3.5" /> Export
            </button>
          </div>
        </div>

        <!-- Deterministic Breakdown -->
        <div class="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-lg bg-slate-50 p-3.5 text-xs dark:bg-slate-900/50">
          <div>
            <span class="text-[#66758A] block">Large Animal-Days</span>
            <strong>{{ c.eligibleLargeAnimalDays }} × {{ formatPaiseToINR(c.rateLargePaise) }}</strong>
          </div>
          <div>
            <span class="text-[#66758A] block">Calf-Days</span>
            <strong>{{ c.eligibleCalfDays }} × {{ formatPaiseToINR(c.rateCalfPaise) }}</strong>
          </div>
          <div>
            <span class="text-[#66758A] block">Claimed / Verified</span>
            <strong>{{ formatPaiseToINR(c.claimedAmountPaise) }}</strong>
          </div>
          <div>
            <span class="text-[#66758A] block">Paid (Mock)</span>
            <strong class="text-[#22A06B]">{{ formatPaiseToINR(c.paidAmountPaise) }}</strong>
          </div>
        </div>

        <p v-if="c.paymentRefDemo" class="mt-2 text-xs text-[#22A06B] font-semibold">
          Simulated Payment Ref: {{ c.paymentRefDemo }} (MOCK PAYMENT / DEMO ONLY)
        </p>
        <p v-if="c.failureReason" class="mt-2 text-xs text-[#D9534F] font-semibold">
          {{ c.failureReason }}
        </p>

        <!-- Workflow Actions -->
        <div class="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
          <button
            v-if="c.status === 'OPERATIONAL_VERIFIED'"
            type="button"
            class="rounded-lg bg-[#0D9488] px-3.5 py-1.5 font-semibold text-white"
            @click="ops.advanceClaimStatus(c.id, 'ELIGIBILITY_VERIFIED')"
          >
            Finance Verify (Checker)
          </button>
          <button
            v-if="c.status === 'ELIGIBILITY_VERIFIED'"
            type="button"
            class="rounded-lg bg-[#101C2C] px-3.5 py-1.5 font-semibold text-white dark:bg-[#0D9488]"
            @click="ops.advanceClaimStatus(c.id, 'SANCTIONED')"
          >
            Issue Sanction Order
          </button>
          <button
            v-if="c.status === 'SANCTIONED' || c.status === 'PAYMENT_FAILED'"
            type="button"
            class="rounded-lg bg-[#22A06B] px-3.5 py-1.5 font-semibold text-white"
            @click="mockPayClaim = c"
          >
            {{ c.status === 'PAYMENT_FAILED' ? 'Retry Mock Payment' : 'Record Mock Payment' }}
          </button>
        </div>
      </div>
    </div>

    <ConfirmDialog
      :open="!!mockPayClaim"
      title="Confirm Simulated Mock Payment (DEMO ONLY)"
      :message="`Record a simulated payment of ${mockPayClaim ? formatPaiseToINR(mockPayClaim.sanctionedAmountPaise || mockPayClaim.verifiedAmountPaise) : ''} for ${mockPayClaim?.id}? No real money is transferred.`"
      confirm-label="Record Mock Payment"
      @confirm="confirmMockPayment"
      @cancel="mockPayClaim = null"
    />
  </div>
</template>
