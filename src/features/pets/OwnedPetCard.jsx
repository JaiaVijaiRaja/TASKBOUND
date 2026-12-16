import { CheckCircle2, Eye } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'
import { cn } from '../../utils/cn.js'
import { PetArtwork } from './PetArtwork.jsx'
import { PET_RARITIES } from './petCatalogue.js'

/**
 * Collection card for an owned pet displaying artwork, stage, XP, and active status.
 */
export function OwnedPetCard({ ownedPet, onInspect, onActivate }) {
  const { species, customName, stage, currentXp, isActive } = ownedPet
  const isMythical = species.rarity === PET_RARITIES.MYTHICAL

  return (
    <article
      className={cn(
        'flex flex-col justify-between rounded-xl border p-5 transition-colors duration-150',
        isActive
          ? 'border-accent-primary bg-bg-elevated/80 shadow-[0_0_0_1px_rgba(59,130,246,0.3)]'
          : 'border-border-subtle bg-bg-card hover:border-border-strong',
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <PetArtwork pet={species} size="md" />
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
          <p className="text-xs text-text-secondary">
            {species.name} · Stage: {stage}
          </p>
          <p className="text-xs font-medium tabular-nums text-accent-primary-soft">
            {currentXp} XP
          </p>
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
            onClick={() => onActivate(ownedPet.petId)}
            className="flex-1"
          >
            Set Active
          </PrimaryButton>
        )}
      </div>
    </article>
  )
}
