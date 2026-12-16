import { CheckCircle2, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { ProgressBar } from '../../components/ui/ProgressBar.jsx'
import { ROUTES } from '../../constants/app.js'
import { PetArtwork } from '../pets/PetArtwork.jsx'
import { calculateEvolutionProgress } from '../pets/evolutionCalculator.js'
import { PET_CATALOGUE, PET_RARITIES } from '../pets/petCatalogue.js'

/**
 * Visual centerpiece displaying the user's active companion, stage-specific artwork,
 * species-specific evolution name, lifetime XP, and real evolution progress.
 */
export function ActivePetCard({ activePet, lastXpReward, taskXpTotal = 0 }) {
  const navigate = useNavigate()
  const speciesId = activePet?.speciesId || activePet?.petId
  const petSpecies = speciesId
    ? PET_CATALOGUE.find((item) => item.id === speciesId)
    : null

  if (!activePet || !petSpecies) {
    return (
      <Card
        title="Active Companion"
        description="Your partner on the productivity journey."
      >
        <EmptyState
          icon={Sparkles}
          title="No active companion selected"
          description="Choose your first pet to accompany you and earn XP from completed tasks."
          action={
            <PrimaryButton
              size="sm"
              leftIcon={Sparkles}
              onClick={() => navigate(ROUTES.PET_SELECTION)}
            >
              Choose Your First Pet
            </PrimaryButton>
          }
        />
      </Card>
    )
  }

  const isMythical = petSpecies.rarity === PET_RARITIES.MYTHICAL
  const currentXp = activePet.currentXp ?? 0
  const evolution = calculateEvolutionProgress(petSpecies.id, currentXp)
  const showRewardFeedback =
    lastXpReward?.petId === (activePet.id || activePet.petId)
  const stageLabel = evolution.currentStage?.stageLabel ?? activePet.stage
  const stageDisplayName =
    evolution.currentStage?.displayName ?? petSpecies.name

  return (
    <Card
      title="Active Companion"
      description="Companion status and evolution progress."
      headerAction={
        <div className="flex items-center gap-2">
          {showRewardFeedback && (
            <Badge variant="success" className="animate-pulse">
              +{lastXpReward.amount} XP
            </Badge>
          )}
          <Badge variant={isMythical ? 'secondary' : 'primary'}>
            {petSpecies.rarity}
          </Badge>
        </div>
      }
      interactive
    >
      <div className="space-y-6">
        <div className="group flex flex-col items-center rounded-xl border border-border-subtle bg-bg-secondary/70 p-6 text-center transition-colors duration-200 hover:border-border-strong">
          <div className="transition-transform duration-200 group-hover:scale-[1.03]">
            <PetArtwork pet={petSpecies} stage={stageLabel} size="lg" />
          </div>

          <div className="mt-4 space-y-1">
            <h3 className="text-lg font-semibold text-text-primary">
              {activePet.customName}
            </h3>
            <p className="text-xs font-medium text-accent-secondary-soft">
              {stageDisplayName} · {stageLabel}
            </p>
            <p className="text-xs text-text-secondary">
              {petSpecies.name} · {currentXp} Lifetime XP ({taskXpTotal} XP from tasks)
            </p>
          </div>
        </div>

        {evolution.isLegendary ? (
          <div className="flex items-center justify-between rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-xs text-success">
            <span className="inline-flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Maximum Evolution Reached (Legendary)</span>
            </span>
            <span className="tabular-nums font-semibold">{currentXp} XP</span>
          </div>
        ) : (
          <div className="space-y-2">
            <ProgressBar
              label={`Next: ${evolution.nextStage?.displayName ?? 'Next Stage'} (${evolution.nextStage?.stageLabel ?? ''})`}
              value={evolution.xpIntoCurrentStage}
              max={evolution.xpSpanToNext}
              valueText={`${currentXp} / ${evolution.xpRequiredForNext} XP`}
              variant={isMythical ? 'secondary' : 'primary'}
            />
            <p className="text-xs text-text-muted">
              {Math.max(evolution.xpRequiredForNext - currentXp, 0)} XP remaining to
              evolve into {evolution.nextStage?.displayName}.
            </p>
          </div>
        )}
      </div>
    </Card>
  )
}
