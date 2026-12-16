import { ArrowRight, Sparkles } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { PetArtwork } from './PetArtwork.jsx'
import { PET_CATALOGUE } from './petCatalogue.js'

/**
 * Celebratory evolution modal shown when an active companion reaches a new stage.
 */
export function EvolutionModal({ evolutionEvent, onClose }) {
  if (!evolutionEvent) return null

  const species = PET_CATALOGUE.find((s) => s.id === evolutionEvent.speciesId)
  if (!species) return null

  return (
    <Modal
      isOpen={Boolean(evolutionEvent)}
      onClose={onClose}
      title="Companion Evolved!"
      description={`${evolutionEvent.petName} has reached a new evolution stage.`}
      footer={
        <PrimaryButton size="sm" leftIcon={Sparkles} onClick={onClose}>
          Continue Journey
        </PrimaryButton>
      }
    >
      <div className="flex flex-col items-center space-y-4 rounded-xl border border-border-subtle bg-bg-secondary/70 p-6 text-center">
        <div className="transition-transform duration-300 hover:scale-105">
          <PetArtwork
            pet={species}
            stage={evolutionEvent.newStage}
            size="lg"
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge variant="neutral">{evolutionEvent.previousStage}</Badge>
          <ArrowRight className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
          <Badge variant="secondary">{evolutionEvent.newStage}</Badge>
        </div>

        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-text-primary">
            {evolutionEvent.newDisplayName}
          </h3>
          <p className="text-xs text-accent-primary-soft">
            {evolutionEvent.petName} · {evolutionEvent.totalXp} Lifetime XP
          </p>
        </div>

        <p className="type-body max-w-sm">{evolutionEvent.newDescription}</p>
      </div>
    </Modal>
  )
}
