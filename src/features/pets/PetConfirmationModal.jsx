import { Badge } from '../../components/ui/Badge.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'
import { useResponsiveExperience } from '../../hooks/useResponsiveExperience.js'
import { cn } from '../../utils/cn.js'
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
  const { isMobile, isTablet } = useResponsiveExperience()
  const isUnifiedNebula = isMobile || isTablet
  if (!pet) return null

  const isMythical = pet.rarity === PET_RARITIES.MYTHICAL

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Confirm Your First Companion"
      description="This companion will join you as your first active partner."
      className={
        isUnifiedNebula
          ? 'border-[#D4AF5F]/45 bg-[#160D28] text-slate-100'
          : undefined
      }
      footer={
        <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row sm:items-center">
          <SecondaryButton
            size="sm"
            onClick={onClose}
            className="min-h-11 w-full sm:min-h-0 sm:w-auto"
          >
            Change Selection
          </SecondaryButton>
          <PrimaryButton
            size="sm"
            onClick={onConfirm}
            className={cn(
              'min-h-11 w-full sm:min-h-0 sm:w-auto',
              isUnifiedNebula &&
                'bg-gradient-to-r from-violet-600 via-purple-600 to-[#B68D40] font-semibold text-white',
            )}
          >
            Begin Journey
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-4">
        <div
          className={cn(
            'flex items-center gap-4 rounded-xl border p-4',
            isUnifiedNebula
              ? 'border-[#D4AF5F]/30 bg-[#110920]'
              : 'border-border-subtle bg-bg-secondary/70',
          )}
        >
          <PetArtwork pet={pet} size="md" />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="wrap-safe text-base font-semibold text-text-primary">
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

        <p className="wrap-safe type-body">
          <span className="font-medium text-text-primary">{customName.trim()}</span>{' '}
          will become your first active companion in TASKBOUND, accompanying you
          as you complete daily tasks.
        </p>
      </div>
    </Modal>
  )
}
