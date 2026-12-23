import { Sparkles } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { InputField } from '../../components/ui/InputField.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { useResponsiveExperience } from '../../hooks/useResponsiveExperience.js'
import { cn } from '../../utils/cn.js'
import { PetArtwork } from './PetArtwork.jsx'
import { PET_RARITIES } from './petCatalogue.js'

/**
 * Interactive glassmorphic preview and naming panel for the currently selected pet species.
 */
export function PetPreviewPanel({
  pet,
  customName,
  onCustomNameChange,
  nameError,
  onOpenConfirm,
}) {
  const { isMobile, isTablet } = useResponsiveExperience()
  const isUnifiedNebula = isMobile || isTablet
  const isMythical = pet.rarity === PET_RARITIES.MYTHICAL
  const displayTitle = customName.trim() || pet.name

  const handleSubmit = (event) => {
    event.preventDefault()
    onOpenConfirm()
  }

  return (
    <section
      className={cn(
        'relative min-w-0 overflow-hidden rounded-2xl border backdrop-blur-3xl lg:sticky lg:top-24',
        isUnifiedNebula
          ? 'border-[#D4AF5F]/35 bg-[#160D28]/90 shadow-[0_20px_50px_rgba(0,0,0,0.65)]'
          : 'border-sky-200/30 bg-[#091124]/78 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.8)] ring-1 ring-inset ring-white/15',
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/[0.07] to-transparent"
      />
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent',
          isUnifiedNebula ? 'via-[#D4AF5F]/75' : 'via-sky-300/80',
        )}
      />

      <div className="border-b border-white/15 px-5 py-4 sm:px-6">
        <h3 className="font-display text-lg font-semibold text-slate-50">
          Companion Preview
        </h3>
        <p className="text-xs text-slate-200">
          Review your selection and give your companion a name.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5 p-5 sm:space-y-6 sm:p-6">
        <div
          className={cn(
            'flex flex-col items-center rounded-xl border p-5 text-center shadow-inner shadow-white/[0.05] backdrop-blur-2xl sm:p-6',
            isUnifiedNebula
              ? 'border-[#D4AF5F]/25 bg-[#110920]/85'
              : 'border-white/15 bg-[#060c1a]/70',
          )}
        >
          <PetArtwork pet={pet} size="lg" />

          <div className="mt-4 w-full min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Badge variant={isMythical ? 'secondary' : 'primary'}>
                {pet.rarity}
              </Badge>
              <Badge variant="neutral">Stage: {pet.initialStage}</Badge>
            </div>

            <h2 className="wrap-safe font-display pt-1 text-xl font-bold text-text-primary">
              {displayTitle}
            </h2>
            {customName.trim() && (
              <p className={cn('text-xs font-medium', isUnifiedNebula ? 'text-[#F4DDA0]' : 'text-sky-300')}>
                Species: {pet.name}
              </p>
            )}
          </div>

          <p className="wrap-safe mt-3 text-xs leading-relaxed text-slate-200">
            {pet.description}
          </p>
        </div>

        <InputField
          label="Companion name"
          placeholder={`Name your ${pet.name.toLowerCase()}...`}
          value={customName}
          onChange={(event) => onCustomNameChange(event.target.value)}
          error={nameError}
          helperText="2 to 20 characters. You can change your selection before confirming."
          maxLength={20}
        />

        <PrimaryButton
          type="submit"
          leftIcon={Sparkles}
          className={cn(
            'min-h-11 w-full font-semibold',
            isUnifiedNebula
              ? 'bg-gradient-to-r from-violet-600 via-purple-600 to-[#B68D40] text-white shadow-lg shadow-purple-900/40 hover:from-violet-500 hover:to-[#C99B3B]'
              : 'bg-gradient-to-r from-sky-500 via-blue-500 to-violet-500 shadow-lg shadow-blue-500/25 hover:from-sky-400 hover:via-blue-400 hover:to-violet-400',
          )}
        >
          Confirm Companion
        </PrimaryButton>
      </form>
    </section>
  )
}
