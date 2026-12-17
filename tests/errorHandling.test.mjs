import test from 'node:test';
import assert from 'node:assert/strict';

import { addNotificationWithDedupe } from '../src/contexts/notificationContext.js';
import { handleAppError, normalizeError } from '../src/services/errors/errorHandler.js';
import {
  clearErrorLogs,
  getRecentErrorLogs,
  sanitizeDiagnostics,
} from '../src/services/errors/errorLogger.js';
import { ERROR_CATEGORIES, NOTIFICATION_TYPES } from '../src/services/errors/errorTypes.js';

test('normalizeError maps network, timeout, auth, database, and domain errors', () => {
  const net = normalizeError(new Error('Failed to fetch'), { feature: 'task', operation: 'create' });
  assert.equal(net.category, ERROR_CATEGORIES.NETWORK);
  assert.equal(net.isOffline, true);
  assert.match(net.message, /offline/i);

  const timeout = normalizeError(new Error('Request timed out'), { feature: 'task', operation: 'update' });
  assert.equal(timeout.category, ERROR_CATEGORIES.NETWORK);
  assert.match(timeout.message, /timed out/i);

  const creds = normalizeError({ message: 'Invalid login credentials' }, { feature: 'auth' });
  assert.equal(creds.category, ERROR_CATEGORIES.AUTH);
  assert.match(creds.message, /email or password/i);

  const dupEmail = normalizeError({ message: 'User already registered' }, { feature: 'auth' });
  assert.equal(dupEmail.category, ERROR_CATEGORIES.AUTH);
  assert.match(dupEmail.message, /already registered/i);

  const expired = normalizeError({ message: 'JWT expired' }, { feature: 'auth' });
  assert.equal(expired.category, ERROR_CATEGORIES.AUTH);
  assert.match(expired.message, /session has expired/i);

  const rls = normalizeError({ code: '42501', message: 'permission denied' }, { feature: 'task' });
  assert.equal(rls.category, ERROR_CATEGORIES.DATABASE);
  assert.match(rls.message, /permission/i);

  const dupXp = normalizeError({ code: '23505', message: 'duplicate key' }, { feature: 'progression', operation: 'xp' });
  assert.equal(dupXp.category, ERROR_CATEGORIES.PROGRESSION);
  assert.match(dupXp.message, /already recorded/i);

  const taskErr = normalizeError({ message: 'db error' }, { feature: 'task', operation: 'create' });
  assert.equal(taskErr.category, ERROR_CATEGORIES.TASK);
  assert.match(taskErr.message, /couldn't be created/i);

  const petErr = normalizeError({ message: 'db error' }, { feature: 'pet', operation: 'switch' });
  assert.equal(petErr.category, ERROR_CATEGORIES.PET);
  assert.match(petErr.message, /active companion/i);

  const streakErr = normalizeError({ message: 'db error' }, { feature: 'progression', operation: 'streak' });
  assert.equal(streakErr.category, ERROR_CATEGORIES.PROGRESSION);
  assert.match(streakErr.message, /streak/i);

  const unknown = normalizeError(new Error('weird glitch'));
  assert.equal(unknown.category, ERROR_CATEGORIES.UNKNOWN);
  assert.ok(unknown.id.startsWith('TB-'));
});

test('addNotificationWithDedupe prevents duplicate active notifications', () => {
  const first = addNotificationWithDedupe([], {
    type: NOTIFICATION_TYPES.ERROR,
    message: 'Your task could not be saved.',
    dedupeKey: 'task-save-err',
  });
  assert.equal(first.length, 1);

  const second = addNotificationWithDedupe(first, {
    type: NOTIFICATION_TYPES.ERROR,
    message: 'Your task could not be saved.',
    dedupeKey: 'task-save-err',
  });
  assert.equal(second.length, 1);
});

test('sanitizeDiagnostics and handleAppError redact sensitive credentials and tokens', () => {
  clearErrorLogs();
  const sanitized = sanitizeDiagnostics({
    password: 'my-secret-password',
    accessToken: 'abc',
    header: 'Bearer secret-token-123',
    rawString: 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.sig',
    safeField: 'ok',
  });

  assert.equal(sanitized.password, '[REDACTED]');
  assert.equal(sanitized.accessToken, '[REDACTED]');
  assert.equal(sanitized.header, 'Bearer [REDACTED]');
  assert.equal(sanitized.rawString, '[REDACTED_JWT]');
  assert.equal(sanitized.safeField, 'ok');

  handleAppError(new Error('Failed with Bearer topsecret123'), {
    feature: 'auth',
    operation: 'login',
    extra: { password: '123' },
  });
  const logs = getRecentErrorLogs();
  assert.equal(logs.length, 1);
  assert.equal(logs[0].technicalDetails.password, '[REDACTED]');
  assert.equal(logs[0].technicalDetails.message.includes('topsecret123'), false);
});
