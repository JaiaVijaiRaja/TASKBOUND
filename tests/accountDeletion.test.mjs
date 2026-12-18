import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CONFIRMATION_PHRASE,
  isDeletionConfirmationValid,
  validateAccountDeletionInput,
} from '../src/features/settings/accountDeletionUtils.js';
import { clearUserLocalCaches } from '../src/services/userCacheManager.js';

test('isDeletionConfirmationValid requires exact DELETE MY ACCOUNT phrase', () => {
  assert.equal(CONFIRMATION_PHRASE, 'DELETE MY ACCOUNT');
  assert.equal(isDeletionConfirmationValid('DELETE MY ACCOUNT'), true);
  assert.equal(isDeletionConfirmationValid('  DELETE MY ACCOUNT  '), true);
  assert.equal(isDeletionConfirmationValid('delete my account'), false);
  assert.equal(isDeletionConfirmationValid('DELETE'), false);
  assert.equal(isDeletionConfirmationValid(''), false);
});

test('validateAccountDeletionInput enforces password re-auth and exact confirmation', () => {
  const missingPass = validateAccountDeletionInput({
    confirmation: 'DELETE MY ACCOUNT',
    password: '',
    requiresPassword: true,
  });
  assert.equal(missingPass.valid, false);
  assert.match(missingPass.error, /password/i);

  const badPhrase = validateAccountDeletionInput({
    confirmation: 'nope',
    password: 'Password123!',
    requiresPassword: true,
  });
  assert.equal(badPhrase.valid, false);
  assert.match(badPhrase.error, /DELETE MY ACCOUNT/);

  const validRemote = validateAccountDeletionInput({
    confirmation: 'DELETE MY ACCOUNT',
    password: 'Password123!',
    requiresPassword: true,
  });
  assert.equal(validRemote.valid, true);
  assert.equal(validRemote.error, null);

  const validLocal = validateAccountDeletionInput({
    confirmation: 'DELETE MY ACCOUNT',
    password: '',
    requiresPassword: false,
  });
  assert.equal(validLocal.valid, true);
});

test('clearUserLocalCaches wipes all user-scoped caches on account deletion', () => {
  const originalWindow = globalThis.window;
  const store = new Map([
    ['taskbound_tasks_v1', '[]'],
    ['taskbound_pet_collection_v1', '{}'],
    ['taskbound_progression_v1', '{}'],
    ['taskbound_xp_outbox_v1', '[]'],
    ['taskbound_streaks_v1', '{}'],
    ['taskbound_evolution_v1', '[]'],
    ['taskbound_profile_v1', '{}'],
  ]);
  globalThis.window = {
    localStorage: {
      removeItem(k) { store.delete(k); },
    },
  };
  try {
    clearUserLocalCaches();
    assert.equal(store.size, 0);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});
