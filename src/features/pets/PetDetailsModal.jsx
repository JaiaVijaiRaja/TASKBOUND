import { CheckCircle2 } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'
import { PetArtwork } from './PetArtwork.jsx'
import { PET_RARITIES } from './petCatalogue.js'

function formatUnlockDate(iso) {
  if (!iso) return 'Unknown'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Unknown'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

/**
 * Detailed inspection modal for an owned pet with active-companion switching.
 */
export function PetDetailsModal({ ownedPet, onClose, onActivate }) {
  if (!ownedPet) return null

  const { species, customName, stage, currentXp, isActive, unlockedAt } = ownedPet
  const isMythical = species.rarity === PET_RARITIES.MYTHICAL

  return (
    <Modal
      isOpen={Boolean(ownedPet)}
      onClose={onClose}
      title={customName}
      description={`${species.name} · Companion Details`}
      footer={
        <>
          <SecondaryButton size="sm" onClick={onClose}>
            Close
          </SecondaryButton>
          {!isActive && (
            <PrimaryButton
              size="sm"
              onClick={() => {
                onActivate(ownedPet.petId)
                onClose()
              }}
            >
              Set as Active Companion
            </PrimaryButton>
          )}
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center gap-4 rounded-xl border border-border-subtle bg-bg-secondary/70 p-4">
          <PetArtwork pet={species} size="lg" />
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant={isMythical ? 'secondary' : 'primary'}>
                {species.rarity}
              </Badge>
              <Badge variant={isActive ? 'success' : 'neutral'}>
                {isActive ? (
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Active
                  </span>
                ) : (
                  'Inactive'
                )}
              </Badge>
            </div>
            <p className="text-xs text-text-secondary">
              Stage: <span className="font-medium text-text-primary">{stage}</span>
            </p>
            <p className="text-xs text-text-secondary">
              Current XP:{' '}
              <span className="font-medium tabular-nums text-accent-primary-soft">
                {currentXp} XP
              </span>
            </p>
          </div>
        </div>

        <p className="type-body">{species.description}</p>

        <div className="grid grid-cols-2 gap-3 rounded-lg border border-border-subtle bg-bg-secondary/40 p-3 text-xs">
          <div>
            <p className="text-text-muted">Unlocked On</p>
            <p className="mt-0.5 font-medium text-text-primary">
              {formatUnlockDate(unlockedAt)}
            </p>
          </div>
          <div>
            <p className="text-text-muted">Evolution Path</p>
            <p className="mt-0.5 truncate font-medium text-text-primary">
              {species.evolutionPath.join(' → ')}
            </p>
          </div>
        </div>
      </div>
    </Modal>
  )
}
