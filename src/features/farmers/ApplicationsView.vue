<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDemoStore } from '@/stores/useDemoStore';
import { useOperationsStore } from '@/stores/useOperationsStore';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import SideDrawer from '@/components/ui/SideDrawer.vue';
import type { FarmerApplication } from '@/types';

const demo = useDemoStore();
const ops = useOperationsStore();

const search = ref('');
const statusFilter = ref('ALL');
const selectedApp = ref<FarmerApplication | null>(null);
const actionReason = ref('');
const resCheck = ref(false);
const ownCheck = ref(false);

const filteredApps = computed(() =>
  demo.dataset.applications.filter((a) => {
    const farmer = demo.dataset.farmers.find((f) => f.id === a.farmerId);
    const matchSearch =
      !search.value ||
      a.id.toLowerCase().includes(search.value.toLowerCase()) ||
      (farmer?.name.toLowerCase().includes(search.value.toLowerCase()) ?? false);
    const matchStatus = statusFilter.value === 'ALL' || a.status === statusFilter.value;
    return matchSearch && matchStatus;
  })
);

function openDrawer(app: FarmerApplication) {
  selectedApp.value = app;
  resCheck.value = app.residenceVerified;
  ownCheck.value = app.ownershipVerified;
  actionReason.value = '';
}

function getFarmerName(id: string) {
  return demo.dataset.farmers.find((f) => f.id === id)?.name || id;
}

function getCampName(id: string) {
  return demo.dataset.camps.find((c) => c.id === id)?.name || id;
}

function performReview(next: 'APPROVED' | 'REJECTED' | 'INFO_REQUESTED') {
  if (!selectedApp.value) return;
  ops.updateApplicationStatus(selectedApp.value.id, next, actionReason.value, {
    residenceVerified: resCheck.value,
    ownershipVerified: ownCheck.value
  });
  if (next === 'APPROVED' || actionReason.value.trim()) {
    selectedApp.value = null;
  }
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-[#182536] dark:text-white">
          Farmer Eligibility &amp; Application Review
        </h1>
        <p class="mt-0.5 text-sm text-[#66758A] dark:text-slate-400">
          Review residence &amp; livestock ownership checklists, eligibility exceptions, and approval timelines.
        </p>
      </div>
    </div>

    <!-- Filters -->
    <div class="flex flex-wrap gap-3">
      <input
        v-model="search"
        type="search"
        placeholder="Search by App ID or Farmer name..."
        class="w-full sm:w-72 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
      />
      <select
        v-model="statusFilter"
        aria-label="Filter status"
        class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
      >
        <option value="ALL">All Statuses</option>
        <option value="SUBMITTED">Submitted</option>
        <option value="UNDER_REVIEW">Under Review</option>
        <option value="INFO_REQUESTED">Info Requested</option>
        <option value="APPROVED">Approved</option>
        <option value="REJECTED">Rejected</option>
      </select>
    </div>

    <!-- Table -->
    <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#15202E]">
      <table class="w-full text-left text-xs">
        <thead class="border-b border-slate-200 bg-slate-50 text-[#66758A] dark:border-slate-800 dark:bg-slate-900/50">
          <tr>
            <th class="px-4 py-3">App ID</th>
            <th class="px-4 py-3">Farmer</th>
            <th class="px-4 py-3">Preferred Camp</th>
            <th class="px-4 py-3">Animals</th>
            <th class="px-4 py-3">Checks</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
          <tr v-for="app in filteredApps" :key="app.id" class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
            <td class="px-4 py-3 font-mono font-semibold">{{ app.id }}</td>
            <td class="px-4 py-3 font-medium">{{ getFarmerName(app.farmerId) }}</td>
            <td class="px-4 py-3">{{ getCampName(app.preferredCampId) }}</td>
            <td class="px-4 py-3">{{ app.animalCount }}</td>
            <td class="px-4 py-3">
              Res: {{ app.residenceVerified ? '✓' : '—' }} • Own: {{ app.ownershipVerified ? '✓' : '—' }}
            </td>
            <td class="px-4 py-3"><StatusBadge :status="app.status" size="sm" /></td>
            <td class="px-4 py-3 text-right">
              <button
                type="button"
                class="rounded-md bg-[#0D9488] px-3 py-1 text-xs font-semibold text-white hover:bg-teal-700"
                @click="openDrawer(app)"
              >
                Review
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Review Drawer -->
    <SideDrawer
      :open="!!selectedApp"
      :title="`Application Review: ${selectedApp?.id || ''}`"
      :subtitle="selectedApp ? getFarmerName(selectedApp.farmerId) : ''"
      @close="selectedApp = null"
    >
      <div v-if="selectedApp" class="space-y-5 text-xs">
        <div class="rounded-lg bg-slate-50 p-3.5 dark:bg-slate-900/50 space-y-1.5">
          <p><strong>Camp:</strong> {{ getCampName(selectedApp.preferredCampId) }}</p>
          <p><strong>Submitted:</strong> {{ selectedApp.submittedAt }}</p>
          <p v-if="selectedApp.eligibilityException" class="text-amber-700 dark:text-amber-300 font-semibold">
            Exception: {{ selectedApp.eligibilityException }}
          </p>
        </div>

        <div class="space-y-2">
          <p class="font-bold text-sm">Verification Checklist (Demo)</p>
          <label class="flex items-center gap-2">
            <input v-model="resCheck" type="checkbox" class="rounded text-[#0D9488]" />
            <span>Village residence verified (Talathi / Gram Sevak placeholder)</span>
          </label>
          <label class="flex items-center gap-2">
            <input v-model="ownCheck" type="checkbox" class="rounded text-[#0D9488]" />
            <span>Livestock ownership / tag reference verified</span>
          </label>
        </div>

        <div>
          <label class="block font-semibold mb-1">Review Remarks (Mandatory for Reject / Info Request)</label>
          <textarea
            v-model="actionReason"
            rows="3"
            placeholder="Enter verification note or reason..."
            class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#1D2B3A]"
          />
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="rounded-lg bg-[#22A06B] px-3.5 py-2 font-semibold text-white hover:bg-emerald-700"
            @click="performReview('APPROVED')"
          >
            Approve
          </button>
          <button
            type="button"
            class="rounded-lg bg-[#F2B84B] px-3.5 py-2 font-semibold text-slate-900 hover:bg-amber-400"
            @click="performReview('INFO_REQUESTED')"
          >
            Request Info
          </button>
          <button
            type="button"
            class="rounded-lg bg-[#D9534F] px-3.5 py-2 font-semibold text-white hover:bg-red-700"
            @click="performReview('REJECTED')"
          >
            Reject
          </button>
        </div>

        <div class="border-t border-slate-200 pt-4 dark:border-slate-800">
          <p class="font-bold mb-2">Review History</p>
          <div v-for="(h, idx) in selectedApp.history" :key="idx" class="mb-2 border-l-2 border-[#0D9488] pl-3">
            <p class="font-semibold">{{ h.action }} • {{ h.date }}</p>
            <p class="text-[#66758A]">{{ h.actor }} ({{ h.role }}): {{ h.note }}</p>
          </div>
        </div>
      </div>
    </SideDrawer>
  </div>
</template>
