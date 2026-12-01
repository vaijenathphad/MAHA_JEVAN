import type { MahaJeevanDataset } from '@/types';

const STORAGE_KEY = 'maha_jeevan_prototype_state_v1';

export function cloneDataset<T>(data: T): T {
  return JSON.parse(JSON.stringify(data)) as T;
}

export function loadPersistedDataset(seed: MahaJeevanDataset): {
  data: MahaJeevanDataset;
  corrupted: boolean;
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = cloneDataset(seed);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return { data: fresh, corrupted: false };
    }
    const parsed = JSON.parse(raw) as Partial<MahaJeevanDataset>;
    if (!validateDatasetShape(parsed)) {
      return { data: cloneDataset(seed), corrupted: true };
    }
    return { data: parsed as MahaJeevanDataset, corrupted: false };
  } catch {
    return { data: cloneDataset(seed), corrupted: true };
  }
}

export function savePersistedDataset(dataset: MahaJeevanDataset): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataset));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function clearPersistedDataset(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function validateDatasetShape(obj: unknown): obj is MahaJeevanDataset {
  if (!obj || typeof obj !== 'object') return false;
  const d = obj as Record<string, unknown>;
  const requiredArrays = [
    'districts',
    'talukas',
    'villages',
    'farmers',
    'animals',
    'camps',
    'applications',
    'attendance',
    'fodderStock',
    'fodderLedger',
    'fodderDistributions',
    'waterTankers',
    'waterTrips',
    'grievances',
    'inspections',
    'claims',
    'notifications',
    'auditEvents',
    'demoUsers',
    'policies'
  ];
  return typeof d.version === 'string' && requiredArrays.every((k) => Array.isArray(d[k]));
}
