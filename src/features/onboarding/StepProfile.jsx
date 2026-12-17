import { User } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { InputField } from '../../components/ui/InputField.jsx'

/**
 * Onboarding Step 3: Display name input with live glass profile preview and validation.
 */
export function StepProfile({ displayName, onChange, error }) {
  const previewName = displayName.trim() || 'Adventurer'

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Your{' '}
          <span className="bg-gradient-to-r from-sky-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
            Profile
          </span>
        </h1>
        <p className="text-sm leading-relaxed text-slate-200">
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
        <span className="type-caption text-slate-200">Profile Preview</span>
        <div className="flex items-center justify-between gap-4 rounded-xl border border-white/15 bg-[#070d1d]/55 p-4 shadow-inner shadow-white/[0.04] backdrop-blur-xl">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-sky-400/40 bg-sky-500/15 text-sky-300">
              <User className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-display truncate text-sm font-semibold text-sky-100">
                {previewName}
              </p>
              <p className="text-xs text-slate-300">Rank · Initiate</p>
            </div>
          </div>
          <Badge variant="primary">0 XP</Badge>
        </div>
      </div>
    </div>
  )
}
