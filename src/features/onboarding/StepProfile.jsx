import { User } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { InputField } from '../../components/ui/InputField.jsx'

/**
 * Onboarding Step 3: Display name input with live profile preview and validation.
 */
export function StepProfile({ displayName, onChange, error }) {
  const previewName = displayName.trim() || 'Adventurer'

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="type-page-heading">Your Profile</h1>
        <p className="type-body">
          Choose the display name shown across your workspace and companion
          records.
        </p>
      </div>

      <InputField
        label="Display name"
        placeholder="Enter your display name"
        leftIcon={User}
        value={displayName}
        onChange={(event) => onChange(event.target.value)}
        error={error}
        helperText="2 to 24 characters. You can update this later in Settings."
        maxLength={24}
      />

      <div className="space-y-2">
        <span className="type-caption">Profile Preview</span>
        <div className="flex items-center justify-between gap-4 rounded-xl border border-border-subtle bg-bg-secondary/70 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-accent-primary/30 bg-accent-primary/15 text-accent-primary-soft">
              <User className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-text-primary">
                {previewName}
              </p>
              <p className="text-xs text-text-muted">Level 1 · Initiate</p>
            </div>
          </div>
          <Badge variant="primary">0 XP</Badge>
        </div>
      </div>
    </div>
  )
}
