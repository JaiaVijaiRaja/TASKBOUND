import test from 'node:test';
import assert from 'node:assert/strict';

import { NAV_ITEMS } from '../src/constants/app.js';
import { getDefaultSettings } from '../src/features/settings/settingsConstants.js';
import { loadSettingsState } from '../src/features/settings/settingsStorageAdapter.js';

function withMockLocalStorage(initialValue, fn) {
  const originalWindow = globalThis.window;
  const store = new Map();
  if (initialValue !== undefined) {
    store.set('taskbound_settings_v1', initialValue);
  }
  globalThis.window = {
    localStorage: {
      getItem(key) {
        return store.has(key) ? store.get(key) : null;
      },
      setItem(key, val) {
        store.set(key, String(val));
      },
      removeItem(key) {
        store.delete(key);
      },
    },
  };
  try {
    return fn();
  } finally {
    if (originalWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = originalWindow;
    }
  }
}

test('NAV_ITEMS contains exactly four primary pages in expected order', () => {
  assert.deepEqual(
    NAV_ITEMS.map((item) => ({ label: item.label, path: item.path })),
    [
      { label: 'My Tasks', path: '/tasks' },
      { label: 'My Pets', path: '/pets' },
      { label: 'Statistics', path: '/statistics' },
      { label: 'Settings', path: '/settings' },
    ],
  );
});

test('sidebarCollapsed defaults to false and persists boolean values', () => {
  assert.equal(getDefaultSettings().sidebarCollapsed, false);

  withMockLocalStorage(undefined, () => {
    const { settings } = loadSettingsState();
    assert.equal(settings.sidebarCollapsed, false);
  });

  withMockLocalStorage(JSON.stringify({ sidebarCollapsed: true, theme: 'light' }), () => {
    const { settings } = loadSettingsState();
    assert.equal(settings.sidebarCollapsed, true);
    assert.equal(settings.theme, 'light');
  });

  withMockLocalStorage(JSON.stringify({ sidebarCollapsed: 'invalid' }), () => {
    const { settings } = loadSettingsState();
    assert.equal(settings.sidebarCollapsed, false);
  });
});
