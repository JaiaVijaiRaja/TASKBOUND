import test from 'node:test';
import assert from 'node:assert/strict';

import {
  OUTBOX_STATUSES,
  loadXpOutbox,
  markOutboxCompleted,
  markOutboxFailed,
  saveXpOutbox,
  upsertOutboxEntry,
} from '../src/features/progression/xpRecoveryService.js';
import { clearUserLocalCaches } from '../src/services/userCacheManager.js';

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
    return fn(store);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
}

test('XP outbox pins ownedPetId, persists across refresh, and reuses completionEventId without duplicates', () => withMockLocalStorage(() => {
  let outbox = loadXpOutbox();
  assert.deepEqual(outbox, []);

  // Task completed while Lion was active -> Lion ID pinned
  outbox = upsertOutboxEntry(outbox, {
    completionEventId: 'task-101',
    taskId: 'task-101',
    ownedPetId: 'lion-uuid',
    xpAmount: 10,
    status: OUTBOX_STATUSES.PENDING,
  });

  // Duplicate enqueue with same completionEventId must not create a second entry
  outbox = upsertOutboxEntry(outbox, {
    completionEventId: 'task-101',
    taskId: 'task-101',
    ownedPetId: 'lion-uuid',
    xpAmount: 10,
    status: OUTBOX_STATUSES.PENDING,
  });
  assert.equal(outbox.length, 1);

  // Mark failed after network drop, then persist to localStorage (simulating refresh)
  outbox = markOutboxFailed(outbox, 'task-101', 'Network error');
  saveXpOutbox(outbox);

  const reloaded = loadXpOutbox();
  assert.equal(reloaded.length, 1);
  assert.equal(reloaded[0].ownedPetId, 'lion-uuid');
  assert.equal(reloaded[0].completionEventId, 'task-101');
  assert.equal(reloaded[0].status, OUTBOX_STATUSES.FAILED);
  assert.equal(reloaded[0].attemptCount, 1);

  // Complete recovery removes item from pending queue
  const afterRecovery = markOutboxCompleted(reloaded, 'task-101');
  assert.equal(afterRecovery.length, 0);
}));

test('clearUserLocalCaches clears taskbound_xp_outbox_v1 on logout', () => withMockLocalStorage((store) => {
  saveXpOutbox([{ completionEventId: 'task-1', ownedPetId: 'pet-1' }]);
  assert.equal(store.has('taskbound_xp_outbox_v1'), true);
  clearUserLocalCaches();
  assert.equal(store.has('taskbound_xp_outbox_v1'), false);
}));
