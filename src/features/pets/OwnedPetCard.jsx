import { CheckCircle2, Eye } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { ProgressBar } from '../../components/ui/ProgressBar.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'
import { cn } from '../../utils/cn.js'
import { PetArtwork } from './PetArtwork.jsx'
import { calculateEvolutionProgress } from './evolutionCalculator.js'
import { PET_RARITIES } from './petCatalogue.js'

/**
 * Collection card for an owned pet displaying stage artwork, species-specific name,
 * evolution progress, XP, and active status.
 */
export function OwnedPetCard({ ownedPet, onInspect, onActivate }) {
  const { species, customName, stage, currentXp, isActive } = ownedPet
  const isMythical = species.rarity === PET_RARITIES.MYTHICAL
  const evolution = calculateEvolutionProgress(species.id, currentXp)
  const stageLabel = evolution.currentStage?.stageLabel ?? stage
  const stageDisplayName = evolution.currentStage?.displayName ?? species.name

  return (
    <article
      className={cn(
        'flex min-w-0 flex-col justify-between rounded-xl border p-5 transition-colors duration-150',
        isActive
          ? 'border-accent-primary bg-bg-elevated/80 shadow-[0_0_0_1px_rgba(59,130,246,0.3)]'
          : 'border-border-subtle bg-bg-card hover:border-border-strong',
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <PetArtwork pet={species} stage={stageLabel} size="md" />
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {isActive ? (
              <Badge variant="success">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                <span>Active</span>
              </Badge>
            ) : (
              <Badge variant="neutral">Inactive</Badge>
            )}
            <Badge variant={isMythical ? 'secondary' : 'primary'}>
              {species.rarity}
            </Badge>
          </div>
        </div>

        <div className="mt-4 space-y-1">
          <h3 className="truncate text-base font-semibold text-text-primary">
            {customName}
          </h3>
          <p className="text-xs font-medium text-accent-secondary-soft">
            {stageDisplayName} · {stageLabel}
          </p>
          <p className="text-xs tabular-nums text-text-secondary">
            {species.name} · {currentXp} Lifetime XP
          </p>
        </div>

        <div className="mt-4">
          {evolution.isLegendary ? (
            <Badge variant="success">Legendary Mastered</Badge>
          ) : (
            <ProgressBar
              value={evolution.xpIntoCurrentStage}
              max={evolution.xpSpanToNext}
              valueText={`${currentXp} / ${evolution.xpRequiredForNext} XP`}
              variant={isMythical ? 'secondary' : 'primary'}
            />
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4">
        <SecondaryButton
          size="sm"
          leftIcon={Eye}
          onClick={() => onInspect(ownedPet)}
          className="flex-1"
        >
          Details
        </SecondaryButton>

        {!isActive && (
          <PrimaryButton
            size="sm"
            onClick={() => onActivate(ownedPet.id)}
            className="flex-1"
          >
            Set Active
          </PrimaryButton>
        )}
      </div>
    </article>
  )
}
