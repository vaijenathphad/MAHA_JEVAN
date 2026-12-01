import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { calculateClaimTotalPaise, calculateDaysRemaining } from '@/utils/calculations';
import { validateDatasetShape, loadPersistedDataset, clearPersistedDataset } from '@/utils/persistence';
import { SEED_DATASET } from '@/data/seed';
import { useDemoStore } from '@/stores/useDemoStore';
import { useOperationsStore } from '@/stores/useOperationsStore';

describe('MAHA-JEEVAN Core Calculations & Persistence', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  it('calculates claim total deterministically in integer paise', () => {
    const total = calculateClaimTotalPaise(1120, 240, 10000, 5000, -250000);
    expect(total).toBe(1120 * 10000 + 240 * 5000 - 250000);
    expect(total).toBe(12150000);
  });

  it('computes fodder days remaining safely', () => {
    const stock = SEED_DATASET.fodderStock[0];
    const days = calculateDaysRemaining(stock);
    expect(days).toBe(2.1);
  });

  it('validates dataset shape and recovers from malformed localStorage', () => {
    expect(validateDatasetShape(SEED_DATASET)).toBe(true);
    expect(validateDatasetShape({ broken: true })).toBe(false);

    localStorage.setItem('maha_jeevan_prototype_state_v1', '{invalid-json');
    const recovered = loadPersistedDataset(SEED_DATASET);
    expect(recovered.corrupted).toBe(true);
    expect(recovered.data.camps.length).toBe(SEED_DATASET.camps.length);
    clearPersistedDataset();
  });

  it('prevents negative fodder stock and avoids double deduction on farmer dispute', () => {
    const demo = useDemoStore();
    const ops = useOperationsStore();

    const tuljapurDry = demo.dataset.fodderStock.find(
      (s) => s.campId === 'CMP-01' && s.fodderType === 'DRY_FODDER'
    )!;
    const initialKg = tuljapurDry.availableKg;

    // Attempt to issue more than available
    const blocked = ops.issueFodderToFarmer({
      campId: 'CMP-01',
      farmerId: 'FRM-01',
      fodderType: 'DRY_FODDER',
      entitledKg: 99999,
      issuedKg: 99999
    });
    expect(blocked).toBe(false);
    expect(tuljapurDry.availableKg).toBe(initialKg);

    // Valid issue
    const ok = ops.issueFodderToFarmer({
      campId: 'CMP-01',
      farmerId: 'FRM-01',
      fodderType: 'DRY_FODDER',
      entitledKg: 35,
      issuedKg: 35
    });
    expect(ok).toBe(true);
    expect(tuljapurDry.availableKg).toBe(initialKg - 35);

    // Farmer dispute should NOT deduct stock again, and should link a grievance
    const newestDist = demo.dataset.fodderDistributions[0];
    const grvBefore = demo.dataset.grievances.length;
    ops.confirmFodderDelivery(newestDist.id, 'PARTIALLY_RECEIVED', 20, 'Short by 15 kg');
    expect(tuljapurDry.availableKg).toBe(initialKg - 35);
    expect(demo.dataset.grievances.length).toBe(grvBefore + 1);
  });

  it('supports demo reset and JSON import/export', () => {
    const demo = useDemoStore();
    demo.dataset.camps[0].status = 'CLOSED';
    const exported = demo.exportJson();
    expect(exported).toContain('CLOSED');

    demo.resetDemo();
    expect(demo.dataset.camps[0].status).toBe('ACTIVE');

    const res = demo.importJson(exported);
    expect(res.ok).toBe(true);
    expect(demo.dataset.camps[0].status).toBe('CLOSED');
  });
});
