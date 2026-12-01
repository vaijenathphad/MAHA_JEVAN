<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useDemoStore, WALKTHROUGH_STEPS } from '@/stores/useDemoStore';
import { useAuthStore } from '@/stores/useAuthStore';
import type { UserRoleId } from '@/types';
import { Compass, ChevronLeft, ChevronRight, X, UserCheck } from 'lucide-vue-next';

const demo = useDemoStore();
const auth = useAuthStore();
const router = useRouter();

const current = computed(() => WALKTHROUGH_STEPS[demo.walkthroughIndex]);

function syncStep(switchSuggestedRole = false) {
  const step = WALKTHROUGH_STEPS[demo.walkthroughIndex];
  if (switchSuggestedRole && step.suggestedRole) {
    auth.switchRole(step.suggestedRole as UserRoleId);
  }
  router.push(step.route);
}

function goStep(delta: number) {
  if (delta > 0) demo.nextWalkthroughStep();
  else demo.prevWalkthroughStep();
  if (demo.walkthroughActive) {
    syncStep(false);
  }
}
</script>

<template>
  <div
    v-if="demo.walkthroughActive"
    class="sticky top-14 z-30 border-b border-teal-500/30 bg-[#101C2C] px-4 py-2.5 text-white shadow-md"
  >
    <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0D9488] text-xs font-bold">
          {{ current.step }}/{{ WALKTHROUGH_STEPS.length }}
        </span>
        <div>
          <div class="flex items-center gap-2">
            <Compass class="h-4 w-4 text-teal-300" />
            <span class="text-sm font-semibold">{{ current.title }}</span>
          </div>
          <p class="text-xs text-slate-300">{{ current.description }}</p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          v-if="current.suggestedRole"
          type="button"
          class="inline-flex items-center gap-1 rounded-md border border-teal-400/50 bg-teal-500/15 px-2.5 py-1 text-xs font-medium text-teal-200 hover:bg-teal-500/25"
          @click="syncStep(true)"
        >
          <UserCheck class="h-3.5 w-3.5" /> Switch Role &amp; Open
        </button>
        <button
          type="button"
          :disabled="demo.walkthroughIndex === 0"
          class="inline-flex items-center gap-1 rounded-md border border-slate-600 px-2.5 py-1 text-xs font-medium disabled:opacity-40 hover:bg-slate-800"
          @click="goStep(-1)"
        >
          <ChevronLeft class="h-3.5 w-3.5" /> Prev
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-md bg-[#0D9488] px-3 py-1 text-xs font-semibold hover:bg-teal-700"
          @click="goStep(1)"
        >
          {{ demo.walkthroughIndex === WALKTHROUGH_STEPS.length - 1 ? 'Finish' : 'Next' }}
          <ChevronRight class="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="Close walkthrough"
          class="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          @click="demo.stopWalkthrough()"
        >
          <X class="h-4 w-4" />
        </button>
      </div>
    </div>
  </div>
</template>
