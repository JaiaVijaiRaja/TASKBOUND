import { User } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { InputField } from '../../components/ui/InputField.jsx'
import { useResponsiveExperience } from '../../hooks/useResponsiveExperience.js'
import { cn } from '../../utils/cn.js'

/**
 * Onboarding Step 3: Display name input with live glass profile preview and validation.
 */
export function StepProfile({ displayName, onChange, error }) {
  const { isMobile, isTablet } = useResponsiveExperience()
  const isUnifiedNebula = isMobile || isTablet
  const previewName = displayName.trim() || 'Adventurer'

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">
      <div className="space-y-2">
        <h1 className="wrap-safe font-display text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Your{' '}
          <span
            className={cn(
              'bg-clip-text text-transparent',
              isUnifiedNebula
                ? 'bg-gradient-to-r from-violet-200 via-purple-200 to-[#E8C97A]'
                : 'bg-gradient-to-r from-sky-300 via-blue-400 to-violet-400',
            )}
          >
            Profile
          </span>
        </h1>
        <p className="wrap-safe text-sm leading-relaxed text-slate-200">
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

      <div className="min-w-0 space-y-2">
        <span className="type-caption text-slate-200">Profile Preview</span>
        <div
          className={cn(
            'flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 shadow-inner shadow-white/[0.04] backdrop-blur-xl',
            isUnifiedNebula
              ? 'border-[#D4AF5F]/25 bg-[#110920]/85'
              : 'border-white/15 bg-[#070d1d]/55',
          )}
        >
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border',
                isUnifiedNebula
                  ? 'border-[#D4AF5F]/40 bg-[#21133B] text-[#F4DDA0]'
                  : 'border-sky-400/40 bg-sky-500/15 text-sky-300',
              )}
            >
              <User className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-display truncate text-sm font-semibold text-sky-100">
                {previewName}
              </p>
              <p className="text-xs text-slate-300">Rank · Initiate</p>
            </div>
          </div>
          <Badge variant={isUnifiedNebula ? 'secondary' : 'primary'} className="shrink-0">
            0 XP
          </Badge>
        </div>
      </div>
    </div>
  )
}
