import { Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'
import { ROUTES } from '../../constants/app.js'
import { PetArtwork } from './PetArtwork.jsx'
import { PET_RARITIES } from './petCatalogue.js'

/**
 * Celebratory reward dialog shown when a streak milestone unlocks a new companion or bonus.
 */
export function PetUnlockModal({ unlockEvent, onClose }) {
  const navigate = useNavigate()
  if (!unlockEvent) return null

  const { milestone, pet, species, status } = unlockEvent
  const isPetUnlock = status === 'pet_unlocked' && pet && species

  return (
    <Modal
      isOpen={Boolean(unlockEvent)}
      onClose={onClose}
      title={isPetUnlock ? 'New Companion Unlocked!' : 'Streak Milestone Reached!'}
      description={`Unlocked via ${milestone.title}`}
      footer={
        <>
          <SecondaryButton size="sm" onClick={onClose}>
            Continue
          </SecondaryButton>
          {isPetUnlock && (
            <PrimaryButton
              size="sm"
              leftIcon={Sparkles}
              onClick={() => {
                onClose()
                navigate(ROUTES.PETS)
              }}
            >
              Visit My Pets
            </PrimaryButton>
          )}
        </>
      }
    >
      {isPetUnlock ? (
        <div className="flex flex-col items-center space-y-4 rounded-xl border border-border-subtle bg-bg-secondary/70 p-6 text-center">
          <div className="transition-transform duration-300 hover:scale-105">
            <PetArtwork pet={species} size="lg" />
          </div>
          <div className="space-y-1.5">
            <Badge
              variant={
                species.rarity === PET_RARITIES.MYTHICAL ? 'secondary' : 'primary'
              }
            >
              {species.rarity}
            </Badge>
            <h3 className="text-lg font-semibold text-text-primary">
              {pet.customName}
            </h3>
            <p className="text-xs text-text-secondary">
              {species.name} · Stage: {pet.stage} · 0 XP
            </p>
          </div>
          <p className="type-body max-w-sm">
            {species.description} Visit <span className="text-text-primary">My Pets</span>{' '}
            anytime to inspect or set this companion as active.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-border-subtle bg-bg-secondary/70 p-5 text-center">
          <p className="text-sm font-semibold text-text-primary">
            {milestone.title} — {milestone.rewardLabel}
          </p>
          <p className="type-body mt-2">
            Your consistency reached {milestone.streakDays} consecutive days! Keep
            going toward the next companion unlock.
          </p>
        </div>
      )}
    </Modal>
  )
}
