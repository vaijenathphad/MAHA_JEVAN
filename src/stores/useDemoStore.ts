import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { SEED_DATASET } from '@/data/seed';
import type {
  AppNotification,
  AuditEvent,
  LanguageCode,
  MahaJeevanDataset,
  ThemeMode
} from '@/types';
import {
  cloneDataset,
  loadPersistedDataset,
  savePersistedDataset,
  validateDatasetShape
} from '@/utils/persistence';
import { getTranslations } from '@/locales';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'warning' | 'error' | 'info';
}

export interface WalkthroughStep {
  step: number;
  title: string;
  description: string;
  route: string;
  suggestedRole?: string;
}

export const WALKTHROUGH_STEPS: WalkthroughStep[] = [
  {
    step: 1,
    title: 'State Command Centre',
    description:
      'Review headline KPIs: active camps, admitted vs verified present animals, fodder reserves, water compliance, and pending claims.',
    route: '/command-centre',
    suggestedRole: 'state_commissioner'
  },
  {
    step: 2,
    title: 'District Shortage Alert',
    description:
      'Inspect Dharashiv-Demo vs Amravati-Demo on the schematic Maharashtra map and drill down into Tuljapur taluka.',
    route: '/geography',
    suggestedRole: 'collector'
  },
  {
    step: 3,
    title: 'Low-Stock Relief Camp',
    description:
      'Tuljapur Gau-Seva Relief Camp has only ~2.1 days of dry fodder remaining. Receive a shipment or transfer stock from Naldurg.',
    route: '/fodder',
    suggestedRole: 'daho'
  },
  {
    step: 4,
    title: 'Farmer Fodder Dispute',
    description:
      'Switch to the Farmer Portal to see Rameshwar Patil’s partial delivery dispute (22 kg vs 35 kg) and linked overdue grievance.',
    route: '/farmer-portal',
    suggestedRole: 'farmer'
  },
  {
    step: 5,
    title: 'JalDoot Tanker Tracking Simulation',
    description:
      'Monitor simulated tanker MH-25-DEMO-402 (delayed +45 min) and advance its trip lifecycle to arrival and receipt verification.',
    route: '/water',
    suggestedRole: 'water_supplier'
  },
  {
    step: 6,
    title: 'Independent Inspection Discrepancy',
    description:
      'Review Flying Squad’s blind count (142 physical vs 158 system) at Ter Camp and test submitting a blind count for Tuljapur Camp.',
    route: '/inspections',
    suggestedRole: 'flying_squad'
  },
  {
    step: 7,
    title: 'Claim Verification & Mock Payment',
    description:
      'Verify and sanction CLM-2026-101 using deterministic paise arithmetic, or retry the simulated failed payment CLM-2026-103.',
    route: '/claims',
    suggestedRole: 'sanction_officer'
  },
  {
    step: 8,
    title: 'State Summary & Audit Trail',
    description:
      'Inspect the read-only Audit Trail showing every action taken during your live demonstration.',
    route: '/audit',
    suggestedRole: 'auditor'
  }
];

export const useDemoStore = defineStore('demo', () => {
  const initial = loadPersistedDataset(SEED_DATASET);
  const dataset = ref<MahaJeevanDataset>(initial.data);
  const storageCorrupted = ref<boolean>(initial.corrupted);

  const language = ref<LanguageCode>(
    (localStorage.getItem('maha_jeevan_lang') as LanguageCode) || 'en'
  );
  const theme = ref<ThemeMode>(
    (localStorage.getItem('maha_jeevan_theme') as ThemeMode) || 'light'
  );

  const selectedDistrictFilter = ref<string>('ALL');
  const toasts = ref<ToastMessage[]>([]);

  const walkthroughActive = ref(false);
  const walkthroughIndex = ref(0);

  const t = computed(() => getTranslations(language.value));
  const activePolicy = computed(
    () => dataset.value.policies[dataset.value.policies.length - 1]
  );

  function persist() {
    savePersistedDataset(dataset.value);
  }

  function setLanguage(lang: LanguageCode) {
    language.value = lang;
    localStorage.setItem('maha_jeevan_lang', lang);
  }

  function applyThemeClass(mode: ThemeMode) {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', mode === 'dark');
    }
  }

  function toggleTheme() {
    theme.value = theme.value === 'light' ? 'dark' : 'light';
    localStorage.setItem('maha_jeevan_theme', theme.value);
    applyThemeClass(theme.value);
  }

  applyThemeClass(theme.value);

  function addToast(
    title: string,
    variant: ToastMessage['variant'] = 'info',
    description?: string
  ) {
    const id = `TST-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    toasts.value.push({ id, title, description, variant });
    setTimeout(() => {
      toasts.value = toasts.value.filter((x) => x.id !== id);
    }, 4500);
  }

  function dismissToast(id: string) {
    toasts.value = toasts.value.filter((x) => x.id !== id);
  }

  function addAuditEvent(event: Omit<AuditEvent, 'id' | 'timestamp'>) {
    const entry: AuditEvent = {
      id: `AUD-${String(dataset.value.auditEvents.length + 1).padStart(3, '0')}`,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      ...event
    };
    dataset.value.auditEvents.unshift(entry);
    persist();
  }

  function addNotification(notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) {
    dataset.value.notifications.unshift({
      id: `NOTIF-${Date.now()}`,
      timestamp: 'Just now',
      read: false,
      ...notif
    });
    persist();
  }

  function markNotificationRead(id: string) {
    const n = dataset.value.notifications.find((x) => x.id === id);
    if (n) {
      n.read = true;
      persist();
    }
  }

  function markAllNotificationsRead() {
    dataset.value.notifications.forEach((n) => {
      n.read = true;
    });
    persist();
  }

  function resetDemo() {
    dataset.value = cloneDataset(SEED_DATASET);
    storageCorrupted.value = false;
    selectedDistrictFilter.value = 'ALL';
    persist();
    addToast('Demo dataset restored to initial seed state', 'success');
  }

  function exportJson(): string {
    return JSON.stringify(dataset.value, null, 2);
  }

  function importJson(rawText: string): { ok: boolean; error?: string } {
    try {
      const parsed = JSON.parse(rawText);
      if (!validateDatasetShape(parsed)) {
        return {
          ok: false,
          error: 'Invalid MAHA-JEEVAN JSON schema. Required collections are missing.'
        };
      }
      dataset.value = parsed;
      storageCorrupted.value = false;
      persist();
      addToast('Demo dataset imported successfully', 'success');
      return { ok: true };
    } catch (e) {
      return {
        ok: false,
        error: e instanceof Error ? e.message : 'Malformed JSON file.'
      };
    }
  }

  function startWalkthrough() {
    walkthroughActive.value = true;
    walkthroughIndex.value = 0;
  }

  function stopWalkthrough() {
    walkthroughActive.value = false;
  }

  function nextWalkthroughStep() {
    if (walkthroughIndex.value < WALKTHROUGH_STEPS.length - 1) {
      walkthroughIndex.value += 1;
    } else {
      walkthroughActive.value = false;
      addToast('Guided demo walkthrough completed!', 'success');
    }
  }

  function prevWalkthroughStep() {
    if (walkthroughIndex.value > 0) {
      walkthroughIndex.value -= 1;
    }
  }

  return {
    dataset,
    storageCorrupted,
    language,
    theme,
    selectedDistrictFilter,
    toasts,
    walkthroughActive,
    walkthroughIndex,
    t,
    activePolicy,
    persist,
    setLanguage,
    toggleTheme,
    addToast,
    dismissToast,
    addAuditEvent,
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
    resetDemo,
    exportJson,
    importJson,
    startWalkthrough,
    stopWalkthrough,
    nextWalkthroughStep,
    prevWalkthroughStep
  };
});
