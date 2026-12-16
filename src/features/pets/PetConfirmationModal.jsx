import { Badge } from '../../components/ui/Badge.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'
import { PetArtwork } from './PetArtwork.jsx'
import { PET_RARITIES } from './petCatalogue.js'

/**
 * Final confirmation dialog before bonding with the user's first active companion.
 */
export function PetConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  pet,
  customName,
}) {
  if (!pet) return null

  const isMythical = pet.rarity === PET_RARITIES.MYTHICAL

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Confirm Your First Companion"
      description="This companion will join you as your first active partner."
      footer={
        <>
          <SecondaryButton size="sm" onClick={onClose}>
            Change Selection
          </SecondaryButton>
          <PrimaryButton size="sm" onClick={onConfirm}>
            Begin Journey
          </PrimaryButton>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center gap-4 rounded-xl border border-border-subtle bg-bg-secondary/70 p-4">
          <PetArtwork pet={pet} size="md" />
          <div className="min-w-0 space-y-1">
            <p className="truncate text-base font-semibold text-text-primary">
              {customName.trim()}
            </p>
            <p className="text-xs text-text-secondary">
              {pet.name} · Stage: {pet.initialStage}
            </p>
            <div className="pt-1">
              <Badge variant={isMythical ? 'secondary' : 'primary'}>
                {pet.rarity}
              </Badge>
            </div>
          </div>
        </div>

        <p className="type-body">
          <span className="font-medium text-text-primary">{customName.trim()}</span>{' '}
          will become your first active companion in TASKBOUND, accompanying you
          as you complete daily tasks.
        </p>
      </div>
    </Modal>
  )
}
