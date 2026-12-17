import test from 'node:test';
import assert from 'node:assert/strict';

import { reconstructStreakStateFromDates } from '../src/features/streaks/streakModel.js';
import { clearUserLocalCaches } from '../src/services/userCacheManager.js';

test('reconstructStreakStateFromDates computes streaks and active days from DB dates', () => {
  const empty = reconstructStreakStateFromDates([], 'UTC');
  assert.equal(empty.currentStreak, 0);
  assert.equal(empty.longestStreak, 0);
  assert.equal(empty.totalActiveDays, 0);

  const state = reconstructStreakStateFromDates(
    ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-15', '2026-12-16'],
    'Asia/Kolkata',
  );
  assert.equal(state.currentStreak, 2);
  assert.equal(state.longestStreak, 3);
  assert.equal(state.totalActiveDays, 5);
  assert.equal(state.lastQualifyingDate, '2026-12-16');
  assert.equal(state.streakStartDate, '2026-12-15');
  assert.equal(state.timeZone, 'Asia/Kolkata');
});

test('clearUserLocalCaches removes all user-scoped localStorage keys without touching settings', () => {
  const originalWindow = globalThis.window;
  const store = new Map([
    ['taskbound_tasks_v1', '[]'],
    ['taskbound_pet_collection_v1', '{}'],
    ['taskbound_progression_v1', '{}'],
    ['taskbound_streaks_v1', '{}'],
    ['taskbound_evolution_v1', '[]'],
    ['taskbound_profile_v1', '{}'],
    ['taskbound_settings_v1', '{"theme":"light"}'],
  ]);

  globalThis.window = {
    localStorage: {
      removeItem(k) {
        store.delete(k);
      },
    },
  };

  try {
    clearUserLocalCaches();
    assert.equal(store.has('taskbound_tasks_v1'), false);
    assert.equal(store.has('taskbound_pet_collection_v1'), false);
    assert.equal(store.has('taskbound_progression_v1'), false);
    assert.equal(store.has('taskbound_streaks_v1'), false);
    assert.equal(store.has('taskbound_evolution_v1'), false);
    assert.equal(store.has('taskbound_profile_v1'), false);
    assert.equal(store.has('taskbound_settings_v1'), true);
  } finally {
    if (originalWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = originalWindow;
    }
  }
});
