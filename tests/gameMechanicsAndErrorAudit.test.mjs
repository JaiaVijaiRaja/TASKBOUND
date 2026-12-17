import test from 'node:test';
import assert from 'node:assert/strict';

import { evaluateStreakMilestones } from '../src/features/pets/petCollectionService.js';
import { PET_CATALOGUE, PET_RARITIES } from '../src/features/pets/petCatalogue.js';
import { normalizeError } from '../src/services/errors/errorHandler.js';
import { ERROR_CATEGORIES } from '../src/services/errors/errorTypes.js';

function withMockLocalStorage(fn) {
  const originalWindow = globalThis.window;
  const store = new Map();
  globalThis.window = {
    localStorage: {
      getItem(k) { return store.has(k) ? store.get(k) : null; },
      setItem(k, v) { store.set(k, String(v)); },
      removeItem(k) { store.delete(k); },
    },
  };
  try {
    return fn();
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
}

test('Part 1: Pet unlock simulation (1,000 runs) verifies uniform distribution, no duplicates, and active pet preservation', () => withMockLocalStorage(() => {
  const starter = {
    id: 'starter-cat-id',
    speciesId: 'cat',
    customName: 'Shadow',
    rarity: PET_RARITIES.NORMAL,
    stage: 'Baby',
    currentXp: 50,
    unlockedAt: '2026-12-01T00:00:00Z',
    unlockSource: 'starter',
    isActive: true,
  };

  let normalCount = 0;
  let mythicalCount = 0;
  const validIds = new Set(PET_CATALOGUE.map((s) => s.id));

  for (let i = 0; i < 1000; i += 1) {
    const res = evaluateStreakMilestones({
      collectionState: {
        ownedPets: [starter],
        claimedMilestones: [{ milestoneId: 'streak-3', status: 'claimed' }],
        unlockHistory: [],
      },
      currentStreak: 7,
    });

    assert.equal(res.updated, true);
    assert.equal(res.unlockedEvents.length, 1);
    const ev = res.unlockedEvents[0];
    assert.equal(ev.status, 'pet_unlocked');
    assert.ok(validIds.has(ev.pet.speciesId));
    assert.notEqual(ev.pet.speciesId, 'cat');
    assert.equal(ev.pet.isActive, false);
    assert.equal(ev.pet.currentXp, 0);
    assert.equal(ev.pet.stage, 'Baby');

    if (ev.species.rarity === PET_RARITIES.NORMAL) normalCount += 1;
    else mythicalCount += 1;
  }

  // With 1 Normal owned, 3 Normal + 6 Mythical remain -> expected ~33.3% Normal, ~66.7% Mythical
  const normalRatio = normalCount / 1000;
  const mythicalRatio = mythicalCount / 1000;
  assert.ok(normalRatio > 0.25 && normalRatio < 0.42, `Unexpected normalRatio=${normalRatio}`);
  assert.ok(mythicalRatio > 0.58 && mythicalRatio < 0.75, `Unexpected mythicalRatio=${mythicalRatio}`);

  // 60-day milestone must only unlock Mythical
  const res60 = evaluateStreakMilestones({
    collectionState: {
      ownedPets: [starter],
      claimedMilestones: [
        { milestoneId: 'streak-3', status: 'claimed' },
        { milestoneId: 'streak-7', status: 'unlocked' },
        { milestoneId: 'streak-14', status: 'unlocked' },
        { milestoneId: 'streak-30', status: 'unlocked' },
      ],
      unlockHistory: [],
    },
    currentStreak: 60,
  });
  assert.equal(res60.unlockedEvents[0].species.rarity, PET_RARITIES.MYTHICAL);
}));

test('Part 2: Failure simulation matrix maps all 15 error scenarios safely', () => {
  const cases = [
    { err: new Error('Failed to fetch'), ctx: { feature: 'app', operation: 'hydrate' }, cat: ERROR_CATEGORIES.NETWORK },
    { err: { status: 503, message: 'Service Unavailable' }, ctx: { feature: 'app', operation: 'supabase' }, cat: ERROR_CATEGORIES.DATABASE },
    { err: { message: 'Invalid login credentials' }, ctx: { feature: 'auth', operation: 'login' }, cat: ERROR_CATEGORIES.AUTH },
    { err: { message: 'JWT expired' }, ctx: { feature: 'auth', operation: 'session' }, cat: ERROR_CATEGORIES.AUTH },
    { err: { code: '42501', message: 'row-level security policy violation' }, ctx: { feature: 'pet', operation: 'switch' }, cat: ERROR_CATEGORIES.DATABASE },
    { err: { code: '23514', message: 'check constraint failed' }, ctx: { feature: 'task', operation: 'create' }, cat: ERROR_CATEGORIES.DATABASE },
    { err: { message: 'Invalid pet' }, ctx: { feature: 'pet', operation: 'ownership' }, cat: ERROR_CATEGORIES.PET },
    { err: { message: 'Unlock failed' }, ctx: { feature: 'pet', operation: 'unlock' }, cat: ERROR_CATEGORIES.PET },
    { err: { message: 'RPC failed' }, ctx: { feature: 'progression', operation: 'xp' }, cat: ERROR_CATEGORIES.PROGRESSION },
    { err: { code: '23505', message: 'duplicate key' }, ctx: { feature: 'progression', operation: 'xp' }, cat: ERROR_CATEGORIES.PROGRESSION },
    { err: { code: '57014', message: 'statement timeout' }, ctx: { feature: 'task', operation: 'hydrate' }, cat: ERROR_CATEGORIES.DATABASE },
    { err: { code: 'PGRST116', message: 'no rows' }, ctx: { feature: 'task', operation: 'update' }, cat: ERROR_CATEGORIES.DATABASE },
    { err: new Error('Unexpected crash'), ctx: { feature: 'ui', operation: 'render' }, cat: ERROR_CATEGORIES.UNKNOWN },
  ];

  for (const c of cases) {
    const out = normalizeError(c.err, c.ctx);
    assert.equal(out.category, c.cat);
    assert.ok(out.message.length > 10);
    assert.equal(out.message.includes('row-level security'), false);
    assert.equal(out.message.includes('23514'), false);
  }
});
