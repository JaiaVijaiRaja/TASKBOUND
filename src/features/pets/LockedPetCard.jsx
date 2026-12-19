import { Flame, Lock } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { cn } from '../../utils/cn.js'
import { PetArtwork } from './PetArtwork.jsx'
import { PET_RARITIES } from './petCatalogue.js'
import { formatLockedSpeciesUnlockHint } from './petGalleryUtils.js'

/**
 * Non-selectable gallery card for unowned catalogue species.
 * Displays actual artwork, species name, rarity, locked indicator, and transparent random-pool info.
 */
export function LockedPetCard({ species }) {
  const isMythical = species.rarity === PET_RARITIES.MYTHICAL
  const unlockHint = formatLockedSpeciesUnlockHint(species)

  return (
    <article
      aria-label={`${species.name} (${species.rarity}, Locked)`}
      className={cn(
        'flex min-w-0 flex-col justify-between rounded-xl border border-border-subtle bg-bg-card/70 p-5 opacity-90',
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="relative">
            <div className="opacity-65 grayscale-[25%]">
              <PetArtwork pet={species} stage={species.initialStage} size="md" />
            </div>
            <span
              aria-hidden="true"
              className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-border-strong bg-bg-card text-text-secondary shadow-sm"
            >
              <Lock className="h-3 w-3" />
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-1.5">
            <Badge variant="neutral">
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>Locked</span>
            </Badge>
            <Badge variant={isMythical ? 'secondary' : 'primary'}>
              {species.rarity}
            </Badge>
          </div>
        </div>

        <div className="mt-4 space-y-1.5">
          <h3 className="wrap-safe text-base font-semibold text-text-primary">
            {species.name}
          </h3>
          <p className="wrap-safe text-xs leading-relaxed text-text-secondary">
            {species.description}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2 border-t border-border-subtle/80 pt-3 text-[11px] leading-snug text-text-muted">
        <Flame className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
        <span className="wrap-safe">{unlockHint}</span>
      </div>
    </article>
  )
}
