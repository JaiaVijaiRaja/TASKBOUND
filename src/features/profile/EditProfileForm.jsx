import { useState } from 'react'
import { Card } from '../../components/ui/Card.jsx'
import { InputField } from '../../components/ui/InputField.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'
import { cn } from '../../utils/cn.js'
import { ProfileAvatar } from './ProfileAvatar.jsx'
import { AVATAR_OPTIONS } from './profileConstants.js'
import { validateProfileForm } from './profileValidation.js'

/**
 * Editable profile form with live preview, predefined avatar selection, and validation.
 */
export function EditProfileForm({ profile, onSave, onCancel }) {
  const [displayName, setDisplayName] = useState(profile.displayName)
  const [avatarId, setAvatarId] = useState(profile.avatarId)
  const [errors, setErrors] = useState({})

  const handleSubmit = (event) => {
    event.preventDefault()
    const validationErrors = validateProfileForm({ displayName })
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    onSave({ displayName: displayName.trim(), avatarId })
  }

  return (
    <Card
      title="Edit Profile"
      description="Preview and save your display name and avatar emblem."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div className="flex items-center gap-4 rounded-xl border border-border-subtle bg-bg-secondary/70 p-4">
          <ProfileAvatar avatarId={avatarId} size="md" />
          <div className="min-w-0">
            <p className="text-xs text-text-muted">Live Preview</p>
            <p className="truncate text-sm font-semibold text-text-primary">
              {displayName.trim() || 'Adventurer'}
            </p>
          </div>
        </div>

        <InputField
          label="Display name"
          placeholder="Enter your display name"
          value={displayName}
          onChange={(event) => {
            setDisplayName(event.target.value)
            if (errors.displayName) setErrors({})
          }}
          error={errors.displayName}
          helperText="2 to 24 characters."
          maxLength={24}
        />

        <div className="space-y-2">
          <span className="block text-xs font-medium text-text-secondary">
            Choose Avatar
          </span>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
            {AVATAR_OPTIONS.map((option) => {
              const isSelected = avatarId === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setAvatarId(option.id)}
                  className={cn(
                    'flex flex-col items-center gap-1.5 rounded-lg border p-2.5 text-center transition-colors duration-150',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft',
                    isSelected
                      ? 'border-accent-primary bg-accent-primary/15 text-text-primary'
                      : 'border-border-subtle bg-bg-secondary/50 text-text-secondary hover:border-border-strong',
                  )}
                >
                  <ProfileAvatar avatarId={option.id} size="sm" />
                  <span className="text-[11px] font-medium">{option.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border-subtle pt-4">
          <SecondaryButton size="sm" onClick={onCancel}>
            Cancel
          </SecondaryButton>
          <PrimaryButton type="submit" size="sm">
            Save Profile
          </PrimaryButton>
        </div>
      </form>
    </Card>
  )
}
