import { Check, Flame, Lock } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { useResponsiveExperience } from '../../hooks/useResponsiveExperience.js'
import { cn } from '../../utils/cn.js'
import { PetArtwork } from './PetArtwork.jsx'
import { PET_RARITIES } from './petCatalogue.js'

/**
 * Selectable species card displaying artwork, name, description, rarity,
 * and either a selection indicator or a streak-unlock lock state.
 */
export function PetCard({ pet, isSelected, isLocked = false, onSelect }) {
  const { isMobile, isTablet } = useResponsiveExperience()
  const isUnifiedNebula = isMobile || isTablet
  const isMythical = pet.rarity === PET_RARITIES.MYTHICAL

  return (
    <button
      type="button"
      disabled={isLocked}
      onClick={() => {
        if (!isLocked) onSelect(pet.id)
      }}
      aria-pressed={!isLocked ? isSelected : undefined}
      aria-disabled={isLocked}
      className={cn(
        'group relative flex h-full w-full min-w-0 flex-col items-start justify-between overflow-hidden rounded-2xl border p-4 text-left backdrop-blur-3xl transition-all duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary',
        isLocked
          ? isUnifiedNebula
            ? 'cursor-not-allowed border-white/15 bg-[#10081E]/75 opacity-85'
            : 'cursor-not-allowed border-white/15 bg-[#070d1d]/72 ring-1 ring-inset ring-white/[0.06] opacity-85'
          : isSelected
            ? isUnifiedNebula
              ? 'border-[#D4AF5F]/80 bg-[#1F1238]/92 shadow-[0_10px_30px_rgba(212,175,95,0.18)] ring-1 ring-inset ring-[#D4AF5F]/25'
              : 'border-sky-400/80 bg-[#0b1530]/82 shadow-[0_12px_36px_rgba(56,189,248,0.22)] ring-1 ring-inset ring-white/20'
            : isUnifiedNebula
              ? 'border-[#D4AF5F]/25 bg-[#160D28]/85 hover:border-[#D4AF5F]/50'
              : 'border-white/15 bg-[#091124]/76 ring-1 ring-inset ring-white/10 hover:border-sky-300/45 hover:bg-[#0d1733]/82',
      )}
    >
      <div className="w-full">
        <div className="flex w-full items-start justify-between gap-3">
          <div className={cn('relative', isLocked && 'opacity-65')}>
            <PetArtwork pet={pet} size="md" />
            {isLocked && (
              <span
                aria-hidden="true"
                className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-border-strong bg-bg-card text-text-secondary shadow-md"
              >
                <Lock className="h-3 w-3" />
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={isMythical ? 'secondary' : 'primary'}>
              {pet.rarity}
            </Badge>
            {isLocked ? (
              <span
                aria-hidden="true"
                className="flex h-5 w-5 items-center justify-center rounded-full border border-border-strong bg-bg-secondary text-text-muted"
              >
                <Lock className="h-3 w-3" />
              </span>
            ) : (
              <span
                aria-hidden="true"
                className={cn(
                  'flex h-5 w-5 items-center justify-center rounded-full border transition-colors duration-150',
                  isSelected
                    ? 'border-accent-primary bg-accent-primary text-text-primary'
                    : 'border-border-strong bg-bg-secondary text-transparent',
                )}
              >
                <Check className="h-3 w-3 stroke-[2.5]" />
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 min-w-0 space-y-1.5">
          <h3 className="wrap-safe font-display text-base font-semibold text-slate-50">
            {pet.name}
          </h3>
          <p className="wrap-safe text-xs leading-relaxed text-slate-200">
            {pet.description}
          </p>
        </div>
      </div>

      {isLocked && (
        <div className="mt-3.5 flex w-full min-w-0 items-center gap-1.5 border-t border-border-subtle/70 pt-2.5 text-[11px] font-medium text-violet-300/90">
          <Flame className="h-3.5 w-3.5 shrink-0 text-amber-400/90" aria-hidden="true" />
          <span className="wrap-safe">Locked · Maintain streaks to unlock randomly</span>
        </div>
      )}
    </button>
  )
}
