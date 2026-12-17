import test from 'node:test';
import assert from 'node:assert/strict';

import { resolveThemePreference } from '../src/contexts/themeContext.js';
import {
  THEMES,
  THEME_OPTIONS,
} from '../src/features/settings/settingsConstants.js';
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

test('THEMES and THEME_OPTIONS define only light and dark', () => {
  assert.equal(THEMES.LIGHT, 'light');
  assert.equal(THEMES.DARK, 'dark');
  assert.equal('SYSTEM' in THEMES, false);
  assert.deepEqual(
    THEME_OPTIONS.map((o) => o.value),
    ['light', 'dark'],
  );
});

test('resolveThemePreference resolves only light and dark modes', () => {
  assert.equal(resolveThemePreference('light'), 'light');
  assert.equal(resolveThemePreference('dark'), 'dark');
  assert.equal(resolveThemePreference('system'), 'dark');
  assert.equal(resolveThemePreference('invalid'), 'dark');
});

test('loadSettingsState preserves light/dark and falls back to dark for system or invalid values', () => {
  withMockLocalStorage(undefined, () => {
    const { settings, error } = loadSettingsState();
    assert.equal(settings.theme, 'dark');
    assert.equal(error, null);
  });

  withMockLocalStorage(JSON.stringify({ theme: 'light' }), () => {
    const { settings, error } = loadSettingsState();
    assert.equal(settings.theme, 'light');
    assert.equal(error, null);
  });

  withMockLocalStorage(JSON.stringify({ theme: 'system' }), () => {
    const { settings } = loadSettingsState();
    assert.equal(settings.theme, 'dark');
  });

  withMockLocalStorage(JSON.stringify({ theme: 'neon-pink' }), () => {
    const { settings } = loadSettingsState();
    assert.equal(settings.theme, 'dark');
  });

  withMockLocalStorage('{corrupted-json', () => {
    const { settings, error } = loadSettingsState();
    assert.equal(settings.theme, 'dark');
    assert.ok(error);
  });
});
