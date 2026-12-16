import { Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { ProgressBar } from '../../components/ui/ProgressBar.jsx'
import { ROUTES } from '../../constants/app.js'
import { PetArtwork } from '../pets/PetArtwork.jsx'
import { PET_CATALOGUE, PET_RARITIES } from '../pets/petCatalogue.js'

/**
 * Visual centerpiece displaying the user's active companion or a prompt to select one.
 */
export function ActivePetCard({ activePet }) {
  const navigate = useNavigate()
  const petSpecies = activePet
    ? PET_CATALOGUE.find((item) => item.id === activePet.petId)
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
          description="Choose your first pet to accompany you and track progression alongside your daily tasks."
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
  const nextEvolutionXp = activePet.nextEvolutionXp ?? 250

  return (
    <Card
      title="Active Companion"
      description="Companion status and evolution progress."
      headerAction={
        <Badge variant={isMythical ? 'secondary' : 'primary'}>
          {petSpecies.rarity}
        </Badge>
      }
      interactive
    >
      <div className="space-y-6">
        <div className="group flex flex-col items-center rounded-xl border border-border-subtle bg-bg-secondary/70 p-6 text-center transition-colors duration-200 hover:border-border-strong">
          <div className="transition-transform duration-200 group-hover:scale-[1.03]">
            <PetArtwork pet={petSpecies} size="lg" />
          </div>

          <div className="mt-4 space-y-1">
            <h3 className="text-lg font-semibold text-text-primary">
              {activePet.customName}
            </h3>
            <p className="text-xs text-text-secondary">
              {petSpecies.name} · Stage: {activePet.stage}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <ProgressBar
            label="Evolution Progress (Preview)"
            value={currentXp}
            max={nextEvolutionXp}
            valueText={`${currentXp} / ${nextEvolutionXp} XP`}
            variant={isMythical ? 'secondary' : 'primary'}
          />
          <p className="text-xs text-text-muted">
            Next stage unlocks at {nextEvolutionXp} XP.
          </p>
        </div>
      </div>
    </Card>
  )
}
