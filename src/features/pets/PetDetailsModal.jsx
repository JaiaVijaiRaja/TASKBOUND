import { CheckCircle2 } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { ProgressBar } from '../../components/ui/ProgressBar.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'
import { PetArtwork } from './PetArtwork.jsx'
import { calculateEvolutionProgress } from './evolutionCalculator.js'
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
 * Detailed inspection modal showing species-specific evolution stage, progress,
 * next-stage preview, evolution history, and active-companion switching.
 */
export function PetDetailsModal({
  ownedPet,
  evolutionHistory = [],
  onClose,
  onActivate,
}) {
  if (!ownedPet) return null

  const { species, customName, stage, currentXp, isActive, unlockedAt } = ownedPet
  const isMythical = species.rarity === PET_RARITIES.MYTHICAL
  const evolution = calculateEvolutionProgress(species.id, currentXp)
  const stageLabel = evolution.currentStage?.stageLabel ?? stage
  const stageDisplayName = evolution.currentStage?.displayName ?? species.name
  const stageDescription =
    evolution.currentStage?.description ?? species.description

  const petEvents = evolutionHistory.filter(
    (ev) => ev.ownedPetId === ownedPet.id,
  )

  return (
    <Modal
      isOpen={Boolean(ownedPet)}
      onClose={onClose}
      title={customName}
      description={`${stageDisplayName} (${species.name}) · Companion Details`}
      footer={
        <>
          <SecondaryButton size="sm" onClick={onClose}>
            Close
          </SecondaryButton>
          {!isActive && (
            <PrimaryButton
              size="sm"
              onClick={() => {
                onActivate(ownedPet.id)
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
          <PetArtwork pet={species} stage={stageLabel} size="lg" />
          <div className="space-y-1.5">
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
              Stage: <span className="font-medium text-text-primary">{stageLabel}</span>
              {' · '}
              {stageDisplayName}
            </p>
            <p className="text-xs text-text-secondary">
              Lifetime XP:{' '}
              <span className="font-medium tabular-nums text-accent-primary-soft">
                {currentXp} XP
              </span>
            </p>
          </div>
        </div>

        <p className="type-body">{stageDescription}</p>

        {evolution.isLegendary ? (
          <div className="rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-xs font-medium text-success">
            Maximum evolution reached! Lifetime XP continues to be tracked.
          </div>
        ) : (
          <div className="space-y-2 rounded-lg border border-border-subtle bg-bg-secondary/40 p-3.5">
            <ProgressBar
              label={`Next Stage: ${evolution.nextStage?.displayName} (${evolution.nextStage?.stageLabel})`}
              value={evolution.xpIntoCurrentStage}
              max={evolution.xpSpanToNext}
              valueText={`${currentXp} / ${evolution.xpRequiredForNext} XP`}
              variant={isMythical ? 'secondary' : 'primary'}
            />
            <p className="text-xs text-text-muted">
              {evolution.nextStage?.description}
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 rounded-lg border border-border-subtle bg-bg-secondary/40 p-3 text-xs">
          <div>
            <p className="text-text-muted">Unlocked On</p>
            <p className="mt-0.5 font-medium text-text-primary">
              {formatUnlockDate(unlockedAt)}
            </p>
          </div>
          <div>
            <p className="text-text-muted">Species</p>
            <p className="mt-0.5 font-medium text-text-primary">{species.name}</p>
          </div>
        </div>

        {petEvents.length > 0 && (
          <div className="space-y-2 border-t border-border-subtle pt-3">
            <p className="text-xs font-medium text-text-secondary">
              Evolution History
            </p>
            <ul className="space-y-1.5">
              {petEvents.map((ev) => (
                <li
                  key={ev.id}
                  className="flex items-center justify-between text-xs text-text-muted"
                >
                  <span>
                    {ev.previousStage} →{' '}
                    <span className="font-medium text-text-primary">
                      {ev.newDisplayName} ({ev.newStage})
                    </span>
                  </span>
                  <span className="tabular-nums">{ev.totalXp} XP</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Modal>
  )
}
