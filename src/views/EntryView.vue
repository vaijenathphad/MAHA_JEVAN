<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useDemoStore } from '@/stores/useDemoStore';
import { useAuthStore } from '@/stores/useAuthStore';
import type { UserRoleId } from '@/types';
import mahaJeevanLogo from '@/assets/maha-jeevan-logo.jpg';
import {
  Activity,
  Smartphone,
  Globe,
  Compass,
  ShieldCheck,
  ArrowRight,
  Wheat,
  Droplets,
  ShieldAlert,
  IndianRupee
} from 'lucide-vue-next';

const demo = useDemoStore();
const auth = useAuthStore();
const router = useRouter();

function enterCommandCentre() {
  auth.switchRole('state_commissioner');
  router.push('/command-centre');
}

function enterFarmerPortal() {
  auth.switchRole('farmer');
  router.push('/farmer-portal');
}

function startGuidedDemo() {
  auth.switchRole('state_commissioner');
  demo.startWalkthrough();
  router.push('/command-centre');
}

function jumpScenario(roleId: UserRoleId, route: string) {
  auth.switchRole(roleId);
  router.push(route);
}

const quickScenarios: {
  title: string;
  subtitle: string;
  badge: string;
  roleId: UserRoleId;
  route: string;
  icon: unknown;
  tone: string;
}[] = [
  {
    title: 'Low-Stock Camp Alert',
    subtitle: 'Tuljapur Camp (~2.1 days dry fodder)',
    badge: 'Fodder Stock',
    roleId: 'daho',
    route: '/fodder',
    icon: Wheat,
    tone: 'text-amber-400'
  },
  {
    title: 'JalDoot Tanker Simulation',
    subtitle: 'MH-25-DEMO-402 route & delivery check',
    badge: 'Water Logistics',
    roleId: 'water_supplier',
    route: '/water',
    icon: Droplets,
    tone: 'text-teal-300'
  },
  {
    title: 'Blind Inspection Variance',
    subtitle: '142 physical vs 158 system count',
    badge: 'Flying Squad',
    roleId: 'flying_squad',
    route: '/inspections',
    icon: ShieldAlert,
    tone: 'text-rose-400'
  },
  {
    title: 'Claims & Mock Payment',
    subtitle: 'Deterministic paise math & sanction',
    badge: 'Finance Cell',
    roleId: 'sanction_officer',
    route: '/claims',
    icon: IndianRupee,
    tone: 'text-emerald-400'
  }
];
</script>

<template>
  <div class="min-h-screen bg-[#101C2C] text-white flex flex-col">
    <!-- Top Bar -->
    <header class="border-b border-slate-800/90 px-4 sm:px-6 py-3.5">
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <img
            :src="mahaJeevanLogo"
            alt="MAHA-JEEVAN Logo"
            class="h-10 w-10 rounded-xl bg-white object-contain p-0.5 shadow-md"
          />
          <div>
            <h1 class="text-sm sm:text-base font-bold tracking-wide leading-tight">
              {{ demo.t.brand.name }}
            </h1>
            <p class="text-[11px] sm:text-xs text-slate-400">{{ demo.t.brand.subtitle }}</p>
          </div>
        </div>
        <div class="flex items-center gap-2.5">
          <span class="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
            <ShieldCheck class="h-3.5 w-3.5" />
            {{ demo.t.brand.demoBadge }}
          </span>
          <select
            aria-label="Language"
            :value="demo.language"
            class="rounded-lg border border-slate-700 bg-[#1D2B3A] px-2.5 py-1.5 text-xs font-medium text-white"
            @change="demo.setLanguage(($event.target as HTMLSelectElement).value as any)"
          >
            <option value="en">English</option>
            <option value="mr">मराठी</option>
            <option value="hi">हिंदी</option>
          </select>
        </div>
      </div>
    </header>

    <!-- Main Presentation Hero -->
    <main class="flex-1 flex items-center justify-center px-4 sm:px-6 py-8 sm:py-10">
      <div class="mx-auto max-w-6xl w-full space-y-6">
        <div class="rounded-2xl border border-slate-800 bg-gradient-to-br from-[#162436] via-[#132030] to-[#101C2C] p-6 sm:p-10 shadow-2xl">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div class="flex-1">
              <span class="inline-block rounded-full bg-teal-500/15 border border-teal-400/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-teal-300">
                {{ demo.t.brand.mission }}
              </span>
              <h2 class="mt-4 text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                {{ demo.t.entry.headline }}
              </h2>
              <p class="mt-3 max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
                {{ demo.t.entry.subheadline }}
              </p>

              <div class="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  class="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-teal-700 transition"
                  @click="enterCommandCentre"
                >
                  <Activity class="h-4 w-4" />
                  {{ demo.t.entry.enterCommandCentre }}
                  <ArrowRight class="h-4 w-4" />
                </button>
                <button
                  type="button"
                  class="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-[#1D2B3A] px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700 transition"
                  @click="enterFarmerPortal"
                >
                  <Smartphone class="h-4 w-4 text-teal-300" />
                  {{ demo.t.entry.exploreFarmerPortal }}
                </button>
                <button
                  type="button"
                  class="inline-flex items-center gap-2 rounded-xl border border-teal-400/40 bg-teal-500/10 px-5 py-3 text-sm font-semibold text-teal-200 hover:bg-teal-500/20 transition"
                  @click="startGuidedDemo"
                >
                  <Compass class="h-4 w-4" />
                  {{ demo.t.common.startWalkthrough }}
                </button>
                <router-link
                  to="/public-directory"
                  class="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-sm font-medium text-slate-300 hover:bg-slate-800 transition"
                >
                  <Globe class="h-4 w-4" />
                  {{ demo.t.entry.viewPublicDirectory }}
                </router-link>
              </div>
            </div>

            <div class="shrink-0 self-center">
              <div class="rounded-2xl bg-white p-4 shadow-2xl ring-4 ring-teal-500/20">
                <img
                  :src="mahaJeevanLogo"
                  alt="MAHA-JEEVAN — Jal, Jameen, Jeevan"
                  class="h-36 sm:h-44 w-auto object-contain"
                />
              </div>
            </div>
          </div>

          <!-- Live Dataset Snapshot -->
          <div class="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-800 pt-6">
            <div>
              <p class="text-xs text-slate-400">Active Demo Camps</p>
              <p class="mt-1 text-2xl font-bold text-white">
                {{ demo.dataset.camps.filter((c) => c.status === 'ACTIVE').length }}
              </p>
            </div>
            <div>
              <p class="text-xs text-slate-400">Interactive Roles</p>
              <p class="mt-1 text-2xl font-bold text-teal-400">{{ demo.dataset.demoUsers.length }}</p>
            </div>
            <div>
              <p class="text-xs text-slate-400">Tracked Animals</p>
              <p class="mt-1 text-2xl font-bold text-white">{{ demo.dataset.animals.length }}</p>
            </div>
            <div>
              <p class="text-xs text-slate-400">Active Scenario Alerts</p>
              <p class="mt-1 text-2xl font-bold text-amber-400">
                {{ demo.dataset.notifications.filter((n) => !n.read).length }}
              </p>
            </div>
          </div>
        </div>

        <!-- One-Click Presentation Scenarios -->
        <div>
          <p class="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            One-Click Interactive Demo Scenarios
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              v-for="sc in quickScenarios"
              :key="sc.title"
              type="button"
              class="group text-left rounded-xl border border-slate-800 bg-[#152233] p-4 hover:border-[#0D9488] hover:bg-[#19293D] transition"
              @click="jumpScenario(sc.roleId, sc.route)"
            >
              <div class="flex items-center justify-between">
                <component :is="sc.icon" class="h-5 w-5" :class="sc.tone" />
                <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 group-hover:text-teal-300">
                  {{ sc.badge }} →
                </span>
              </div>
              <p class="mt-2.5 text-sm font-bold text-white">{{ sc.title }}</p>
              <p class="mt-0.5 text-xs text-slate-400">{{ sc.subtitle }}</p>
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
