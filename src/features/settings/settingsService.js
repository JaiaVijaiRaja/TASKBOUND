import { loadSettingsState, saveSettingsState } from './settingsStorageAdapter.js'

export const settingsService = {
  getSettings() {
    return loadSettingsState()
  },

  updateSettings(currentSettings, partial) {
    const nextSettings = {
      ...currentSettings,
      ...partial,
      notifications: {
        ...currentSettings.notifications,
        ...(partial.notifications ?? {}),
      },
    }

    const saveResult = saveSettingsState(nextSettings)
    if (!saveResult.ok) {
      return { settings: currentSettings, error: saveResult.error }
    }

    return { settings: nextSettings, error: null }
  },
}
