<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useDemoStore } from '@/stores/useDemoStore';
import { useAuthStore } from '@/stores/useAuthStore';
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue';
import WalkthroughBanner from '@/components/workflows/WalkthroughBanner.vue';
import ToastContainer from '@/components/ui/ToastContainer.vue';
import type { LanguageCode, UserRoleId } from '@/types';
import mahaJeevanLogo from '@/assets/maha-jeevan-logo.jpg';
import {
  LayoutDashboard,
  Activity,
  Building2,
  MapPin,
  Smartphone,
  FileCheck2,
  Users,
  PawPrint,
  Tent,
  ClipboardCheck,
  Wheat,
  Droplets,
  MessageSquareWarning,
  ShieldAlert,
  IndianRupee,
  BarChart3,
  Bell,
  History,
  Settings,
  Globe,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  RotateCcw,
  Download,
  Upload,
  Compass,
  ShieldCheck
} from 'lucide-vue-next';

const demo = useDemoStore();
const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const sidebarCollapsed = ref(false);
const mobileDrawerOpen = ref(false);
const demoMenuOpen = ref(false);
const resetDialogOpen = ref(false);
const fileInputRef = ref<HTMLInputElement | null>(null);

const iconMap: Record<string, unknown> = {
  LayoutDashboard,
  Activity,
  Building2,
  MapPin,
  Smartphone,
  FileCheck2,
  Users,
  PawPrint,
  Tent,
  ClipboardCheck,
  Wheat,
  Droplets,
  MessageSquareWarning,
  ShieldAlert,
  IndianRupee,
  BarChart3,
  Bell,
  History,
  Settings,
  Globe
};

const unreadNotifications = computed(
  () => demo.dataset.notifications.filter((n) => !n.read).length
);

const currentNavLabel = computed(() => {
  const found = auth.visibleNavItems.find((n) => n.route === route.path);
  return found ? demo.t.nav[found.labelKey] : (route.meta.title as string) || 'MAHA-JEEVAN';
});

function handleRoleChange(event: Event) {
  const roleId = (event.target as HTMLSelectElement).value as UserRoleId;
  auth.switchRole(roleId);
  const target = auth.getDefaultRouteForRole(roleId);
  router.push(target);
}

function handleLangChange(event: Event) {
  demo.setLanguage((event.target as HTMLSelectElement).value as LanguageCode);
}

function handleStartWalkthrough() {
  demoMenuOpen.value = false;
  demo.startWalkthrough();
  router.push('/command-centre');
}

function handleExportJson() {
  demoMenuOpen.value = false;
  const content = demo.exportJson();
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `maha-jeevan-demo-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  demo.addToast('Exported demo dataset JSON', 'success');
}

function triggerImport() {
  demoMenuOpen.value = false;
  fileInputRef.value?.click();
}

function handleFileSelected(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const res = demo.importJson(String(reader.result || ''));
    if (!res.ok) {
      demo.addToast('Import failed', 'error', res.error);
    }
  };
  reader.readAsText(file);
  input.value = '';
}

function confirmReset() {
  resetDialogOpen.value = false;
  demoMenuOpen.value = false;
  demo.resetDemo();
}
</script>

<template>
  <div class="flex min-h-screen bg-[#F4F7FA] text-[#182536] dark:bg-[#0D1623] dark:text-slate-100">
    <!-- Desktop Sidebar -->
    <aside
      class="hidden lg:flex flex-col border-r border-slate-800 bg-[#101C2C] text-slate-200 transition-all duration-200 shrink-0"
      :class="sidebarCollapsed ? 'w-16' : 'w-64'"
    >
      <div class="flex h-14 items-center justify-between border-b border-slate-800 px-3">
        <router-link to="/" class="flex items-center gap-2.5 overflow-hidden">
          <img
            :src="mahaJeevanLogo"
            alt="MAHA-JEEVAN Logo"
            class="h-8 w-8 shrink-0 rounded-lg bg-white object-contain p-0.5 shadow-sm"
          />
          <div v-if="!sidebarCollapsed" class="truncate">
            <p class="text-sm font-bold tracking-wide text-white leading-none">MAHA-JEEVAN</p>
            <p class="text-[10px] text-teal-300 mt-0.5">DEMO PLATFORM</p>
          </div>
        </router-link>
        <button
          type="button"
          aria-label="Toggle sidebar"
          class="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          @click="sidebarCollapsed = !sidebarCollapsed"
        >
          <ChevronRight v-if="sidebarCollapsed" class="h-4 w-4" />
          <ChevronLeft v-else class="h-4 w-4" />
        </button>
      </div>

      <div v-if="!sidebarCollapsed" class="border-b border-slate-800 px-3 py-2.5">
        <label class="flex items-center justify-between text-[11px] text-slate-400 cursor-pointer">
          <span>Show all demo modules</span>
          <input
            v-model="auth.showAllNavForDemo"
            type="checkbox"
            class="rounded border-slate-600 bg-slate-800 text-[#0D9488] focus:ring-[#0D9488]"
          />
        </label>
      </div>

      <nav class="flex-1 overflow-y-auto px-2 py-3 space-y-0.5" aria-label="Primary navigation">
        <router-link
          v-for="item in auth.visibleNavItems"
          :key="item.key"
          :to="item.route"
          class="flex items-center gap-3 rounded-lg px-2.5 py-2 text-xs font-medium transition"
          :class="
            route.path === item.route
              ? 'bg-[#0D9488] text-white shadow-sm'
              : 'text-slate-300 hover:bg-[#1D2B3A] hover:text-white'
          "
          :title="sidebarCollapsed ? demo.t.nav[item.labelKey] : undefined"
        >
          <component :is="iconMap[item.icon]" class="h-4 w-4 shrink-0" />
          <span v-if="!sidebarCollapsed" class="truncate">{{ demo.t.nav[item.labelKey] }}</span>
        </router-link>
      </nav>

      <div v-if="!sidebarCollapsed" class="border-t border-slate-800 p-3 text-[11px] text-slate-400">
        <p class="font-semibold text-slate-200 truncate">{{ auth.currentUser?.name }}</p>
        <p class="truncate">{{ auth.currentUser?.scopeLabel }}</p>
        <p class="mt-1 text-[10px] text-amber-300">Synthetic Data Only</p>
      </div>
    </aside>

    <!-- Mobile Navigation Drawer -->
    <div
      v-if="mobileDrawerOpen"
      class="fixed inset-0 z-50 flex lg:hidden bg-slate-950/60"
      @click.self="mobileDrawerOpen = false"
    >
      <aside class="flex w-72 flex-col bg-[#101C2C] text-slate-200 shadow-2xl">
        <div class="flex h-14 items-center justify-between border-b border-slate-800 px-4">
          <div class="flex items-center gap-2.5">
            <img
              :src="mahaJeevanLogo"
              alt="MAHA-JEEVAN Logo"
              class="h-8 w-8 rounded-lg bg-white object-contain p-0.5"
            />
            <span class="font-bold text-white">MAHA-JEEVAN</span>
          </div>
          <button
            type="button"
            aria-label="Close navigation"
            class="rounded-md p-1 text-slate-400 hover:text-white"
            @click="mobileDrawerOpen = false"
          >
            <X class="h-5 w-5" />
          </button>
        </div>
        <div class="border-b border-slate-800 px-4 py-2.5">
          <label class="flex items-center justify-between text-xs text-slate-300">
            <span>Show all demo modules</span>
            <input v-model="auth.showAllNavForDemo" type="checkbox" class="rounded text-[#0D9488]" />
          </label>
        </div>
        <nav class="flex-1 overflow-y-auto p-3 space-y-1">
          <router-link
            v-for="item in auth.visibleNavItems"
            :key="item.key"
            :to="item.route"
            class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium"
            :class="
              route.path === item.route
                ? 'bg-[#0D9488] text-white'
                : 'text-slate-300 hover:bg-[#1D2B3A]'
            "
            @click="mobileDrawerOpen = false"
          >
            <component :is="iconMap[item.icon]" class="h-4 w-4 shrink-0" />
            <span>{{ demo.t.nav[item.labelKey] }}</span>
          </router-link>
        </nav>
      </aside>
    </div>

    <!-- Main Content Column -->
    <div class="flex min-w-0 flex-1 flex-col">
      <!-- Top Header -->
      <header class="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 sm:px-5 dark:border-slate-800 dark:bg-[#101C2C]">
        <div class="flex items-center gap-2 min-w-0">
          <button
            type="button"
            aria-label="Open menu"
            class="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
            @click="mobileDrawerOpen = true"
          >
            <Menu class="h-5 w-5" />
          </button>

          <span class="hidden sm:inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-300">
            <ShieldCheck class="h-3.5 w-3.5" />
            {{ demo.t.brand.demoBadge }}
          </span>
        </div>

        <div class="flex items-center gap-2">
          <!-- Role Switcher -->
          <div class="flex items-center gap-1.5">
            <label for="role-select" class="sr-only">Demo Role</label>
            <select
              id="role-select"
              :value="auth.currentRoleId"
              class="max-w-[160px] sm:max-w-[230px] rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-[#182536] dark:border-slate-700 dark:bg-[#1D2B3A] dark:text-slate-100"
              @change="handleRoleChange"
            >
              <option v-for="u in demo.dataset.demoUsers" :key="u.id" :value="u.roleId">
                {{ u.roleTitle }} — {{ u.scopeLevel }}
              </option>
            </select>
          </div>

          <!-- Language Selector -->
          <select
            aria-label="Language"
            :value="demo.language"
            class="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-[#1D2B3A]"
            @change="handleLangChange"
          >
            <option value="en">EN</option>
            <option value="mr">मराठी</option>
            <option value="hi">हिंदी</option>
          </select>

          <!-- Theme Toggle -->
          <button
            type="button"
            aria-label="Toggle theme"
            class="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            @click="demo.toggleTheme()"
          >
            <Sun v-if="demo.theme === 'dark'" class="h-4 w-4" />
            <Moon v-else class="h-4 w-4" />
          </button>

          <!-- Notifications -->
          <router-link
            to="/notifications"
            aria-label="Notifications"
            class="relative rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Bell class="h-4 w-4" />
            <span
              v-if="unreadNotifications > 0"
              class="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#D9534F] text-[10px] font-bold text-white"
            >
              {{ unreadNotifications }}
            </span>
          </router-link>

          <!-- Demo Tools Menu -->
          <div class="relative">
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-lg bg-[#101C2C] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1D2B3A] dark:bg-[#0D9488]"
              @click="demoMenuOpen = !demoMenuOpen"
            >
              <Compass class="h-3.5 w-3.5" />
              <span class="hidden sm:inline">Demo Tools</span>
            </button>
            <div
              v-if="demoMenuOpen"
              class="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-[#15202E]"
            >
              <button
                type="button"
                class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                @click="handleStartWalkthrough"
              >
                <Compass class="h-4 w-4 text-[#0D9488]" />
                {{ demo.t.common.startWalkthrough }}
              </button>
              <button
                type="button"
                class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                @click="handleExportJson"
              >
                <Download class="h-4 w-4 text-slate-500" />
                {{ demo.t.common.exportJson }}
              </button>
              <button
                type="button"
                class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                @click="triggerImport"
              >
                <Upload class="h-4 w-4 text-slate-500" />
                {{ demo.t.common.importJson }}
              </button>
              <hr class="my-1 border-slate-200 dark:border-slate-700" />
              <button
                type="button"
                class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#D9534F] hover:bg-red-50 dark:hover:bg-red-950/40"
                @click="resetDialogOpen = true"
              >
                <RotateCcw class="h-4 w-4" />
                {{ demo.t.common.resetDemo }}
              </button>
            </div>
          </div>
          <input
            ref="fileInputRef"
            type="file"
            accept="application/json"
            class="hidden"
            @change="handleFileSelected"
          />
        </div>
      </header>

      <!-- Walkthrough Banner -->
      <WalkthroughBanner />

      <!-- Corrupted Storage Recovery Banner -->
      <div
        v-if="demo.storageCorrupted"
        class="flex items-center justify-between bg-amber-50 px-5 py-2 text-xs text-amber-900 border-b border-amber-200"
      >
        <span>Local browser state was malformed and safely recovered from synthetic seed data.</span>
        <button
          type="button"
          class="font-semibold underline"
          @click="demo.storageCorrupted = false"
        >
          Dismiss
        </button>
      </div>

      <!-- Breadcrumb + Page Body -->
      <main class="flex-1 px-3 py-5 sm:px-6 max-w-7xl w-full mx-auto">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#66758A] dark:text-slate-400">
          <div class="flex items-center gap-1.5">
            <router-link to="/" class="hover:text-[#0D9488]">MAHA-JEEVAN</router-link>
            <span>/</span>
            <span class="font-medium text-[#182536] dark:text-slate-200">{{ currentNavLabel }}</span>
          </div>
          <span class="text-[11px]">
            Role: <strong class="text-[#182536] dark:text-slate-200">{{ auth.currentUser?.roleTitle }}</strong>
            ({{ auth.currentUser?.scopeLabel }})
          </span>
        </div>

        <router-view />
      </main>

      <footer class="border-t border-slate-200 bg-white px-6 py-3 text-center text-[11px] text-[#66758A] dark:border-slate-800 dark:bg-[#101C2C] dark:text-slate-400">
        MAHA-JEEVAN Interactive Frontend Prototype — Synthetic Demonstration Data Only. {{ demo.t.common.simulatedNotice }}
      </footer>
    </div>

    <ConfirmDialog
      :open="resetDialogOpen"
      title="Reset Demo Dataset?"
      message="This will restore all camps, fodder stock, water trips, grievances, inspections, and claims to the original synthetic seed scenario."
      confirm-label="Reset Demo"
      :danger="true"
      @confirm="confirmReset"
      @cancel="resetDialogOpen = false"
    />

    <ToastContainer />
  </div>
</template>
