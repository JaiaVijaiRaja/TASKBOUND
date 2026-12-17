import test from 'node:test';
import assert from 'node:assert/strict';

import { activePetService } from '../src/features/pets/activePetService.js';
import { petCollectionService } from '../src/features/pets/petCollectionService.js';
import { xpService } from '../src/features/progression/xpService.js';
import { TASK_STATUSES } from '../src/features/tasks/taskConstants.js';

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

test('Multi-pet XP isolation: switching Lion (450 XP) -> Dragon (120 XP) -> complete task -> switch back', () => withMockLocalStorage(() => {
  const lion = {
    id: 'owned-lion-uuid',
    speciesId: 'lion',
    customName: 'Leo',
    rarity: 'Normal',
    stage: 'Adolescent',
    currentXp: 450,
    lifetimeXp: 450,
    unlockedAt: '2026-12-01T00:00:00Z',
    unlockSource: 'starter',
    isActive: true,
  };

  const dragon = {
    id: 'owned-dragon-uuid',
    speciesId: 'dragon',
    customName: 'Ignis',
    rarity: 'Mythical',
    stage: 'Youngling',
    currentXp: 120,
    lifetimeXp: 120,
    unlockedAt: '2026-12-10T00:00:00Z',
    unlockSource: 'milestone:7-day',
    isActive: false,
  };

  let collectionState = {
    ownedPets: [lion, dragon],
    claimedMilestones: [],
    unlockHistory: [],
  };

  let petProgressMap = {
    [lion.id]: { id: lion.id, speciesId: 'lion', customName: 'Leo', stage: 'Adolescent', currentXp: 450 },
    [dragon.id]: { id: dragon.id, speciesId: 'dragon', customName: 'Ignis', stage: 'Youngling', currentXp: 120 },
  };

  // TEST 3: Switch from Lion to Dragon
  const switch1 = activePetService.switchActivePet(collectionState, dragon.id);
  assert.equal(switch1.switched, true);
  assert.equal(switch1.error, null);
  collectionState = switch1.collectionState;

  const activeAfterSwitch = collectionState.ownedPets.find((p) => p.isActive);
  assert.equal(activeAfterSwitch.id, dragon.id);
  assert.equal(
    collectionState.ownedPets.filter((p) => p.isActive).length,
    1,
  );

  // TEST 4: Complete a task -> only Dragon receives +10 XP
  const task = {
    id: 'task-uuid-1',
    title: 'Ship audit report',
    status: TASK_STATUSES.PENDING,
  };

  const reward = xpService.processTaskCompletionReward({
    task,
    previousStatus: TASK_STATUSES.PENDING,
    nextStatus: TASK_STATUSES.COMPLETED,
    activePet: activeAfterSwitch,
    existingTransactions: [],
    petProgressMap,
  });

  assert.equal(reward.awarded, true);
  assert.equal(reward.transaction.ownedPetId, dragon.id);
  assert.equal(reward.transaction.xpAmount, 10);
  petProgressMap = reward.petProgressMap;

  const credited = petCollectionService.creditOwnedPetXp(
    collectionState,
    dragon.id,
    reward.transaction.xpAmount,
  );
  assert.equal(credited.updated, true);
  collectionState = credited.collectionState;

  const dragonAfter = collectionState.ownedPets.find((p) => p.id === dragon.id);
  const lionAfter = collectionState.ownedPets.find((p) => p.id === lion.id);
  assert.equal(dragonAfter.currentXp, 130);
  assert.equal(lionAfter.currentXp, 450);

  // TEST 5: Switch back to Lion -> Lion still has 450 XP
  const switch2 = activePetService.switchActivePet(collectionState, lion.id);
  assert.equal(switch2.switched, true);
  collectionState = switch2.collectionState;

  const lionFinal = collectionState.ownedPets.find((p) => p.id === lion.id);
  const dragonFinal = collectionState.ownedPets.find((p) => p.id === dragon.id);
  assert.equal(lionFinal.isActive, true);
  assert.equal(lionFinal.currentXp, 450);
  assert.equal(dragonFinal.isActive, false);
  assert.equal(dragonFinal.currentXp, 130);
}));
