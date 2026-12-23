import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BrandMark } from '../components/common/BrandMark.jsx'
import { Badge } from '../components/ui/Badge.jsx'
import { ROUTES } from '../constants/app.js'
import { PetCard } from '../features/pets/PetCard.jsx'
import { PetConfirmationModal } from '../features/pets/PetConfirmationModal.jsx'
import { PetPreviewPanel } from '../features/pets/PetPreviewPanel.jsx'
import { PET_CATALOGUE, PET_RARITIES } from '../features/pets/petCatalogue.js'
import { validatePetName } from '../features/pets/petValidation.js'
import { useApp } from '../hooks/useApp.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useResponsiveExperience } from '../hooks/useResponsiveExperience.js'
import { cn } from '../utils/cn.js'

/**
 * Dedicated first-pet selection page with atmospheric gradient backdrop,
 * oval neon-glass header, and glassmorphic pet cards.
 */
export function PetSelectionPage() {
  useDocumentTitle('Choose Your First Pet')
  const navigate = useNavigate()
  const { isMobile, isTablet } = useResponsiveExperience()
  const isUnifiedNebula = isMobile || isTablet
  const { selectActivePet } = useApp()

  const normalPets = useMemo(
    () => PET_CATALOGUE.filter((pet) => pet.rarity === PET_RARITIES.NORMAL),
    [],
  )
  const mythicalPets = useMemo(
    () => PET_CATALOGUE.filter((pet) => pet.rarity === PET_RARITIES.MYTHICAL),
    [],
  )

  const [selectedPetId, setSelectedPetId] = useState(
    () => normalPets[0]?.id ?? PET_CATALOGUE[0].id,
  )
  const [customName, setCustomName] = useState('')
  const [nameError, setNameError] = useState('')
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  const selectedPet = useMemo(
    () => normalPets.find((pet) => pet.id === selectedPetId) ?? normalPets[0],
    [normalPets, selectedPetId],
  )

  const handleSelectPet = (petId) => {
    const isStarterEligible = normalPets.some((pet) => pet.id === petId)
    if (isStarterEligible) {
      setSelectedPetId(petId)
    }
  }

  const handleCustomNameChange = (value) => {
    setCustomName(value)
    if (nameError) {
      setNameError(validatePetName(value))
    }
  }

  const handleOpenConfirm = () => {
    const error = validatePetName(customName)
    if (error) {
      setNameError(error)
      return
    }
    setIsConfirmOpen(true)
  }

  const handleConfirmCompanion = async () => {
    const result = await selectActivePet({
      petId: selectedPet.id,
      customName: customName.trim(),
      stage: selectedPet.initialStage,
    })
    if (result?.error) {
      setNameError(result.error)
      setIsConfirmOpen(false)
      return
    }
    setIsConfirmOpen(false)
    navigate(ROUTES.TASKS)
  }

  return (
    <div
      data-pet-selection-experience={isUnifiedNebula ? 'mobile-nebula' : 'standard'}
      className={cn(
        'relative min-h-screen overflow-x-clip text-text-primary',
        isUnifiedNebula
          ? 'bg-[#0B0614] pb-[env(safe-area-inset-bottom)]'
          : 'bg-[#030712]',
      )}
    >
      {/* Atmospheric gradient backdrop */}
      {isUnifiedNebula ? (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.22)_0%,rgba(88,28,135,0.16)_42%,transparent_75%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_88%_88%,rgba(212,175,95,0.10)_0%,transparent_52%)]"
          />
        </>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_88%_90%,rgba(147,197,253,0.4)_0%,rgba(37,99,235,0.32)_32%,rgba(15,23,42,0.16)_64%,transparent_84%)] blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_10%_82%,rgba(29,78,216,0.3)_0%,rgba(30,58,138,0.14)_38%,transparent_68%)] blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed -right-24 -top-24 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl"
          />
        </>
      )}

      {/* Floating Oval Header */}
      <div className="sticky top-4 z-30 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <header
          className={cn(
            'flex h-14 items-center justify-between gap-2 rounded-full border px-4 ring-1 ring-inset ring-white/15 backdrop-blur-3xl sm:px-6',
            isUnifiedNebula
              ? 'border-[#D4AF5F]/45 bg-[#160D28]/90 shadow-[0_0_24px_rgba(139,92,246,0.22)]'
              : 'border-sky-400/50 bg-[#091124]/78 shadow-[0_0_28px_rgba(56,189,248,0.22)]',
          )}
        >
          <BrandMark compactOnNarrow />
          <Badge
            variant="secondary"
            className={cn(
              'shrink-0 backdrop-blur-md',
              isUnifiedNebula && 'border-[#D4AF5F]/40 bg-[#21133B] text-[#F4DDA0]',
            )}
          >
            First Companion
          </Badge>
        </header>
      </div>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        <div className="mb-6 space-y-2.5 sm:mb-8">
          <h1 className="wrap-safe font-display text-2xl font-bold tracking-tight text-text-primary sm:text-4xl">
            Choose Your{' '}
            <span
              className={cn(
                'bg-clip-text text-transparent',
                isUnifiedNebula
                  ? 'bg-gradient-to-r from-violet-200 via-purple-200 to-[#E8C97A]'
                  : 'bg-gradient-to-r from-sky-300 via-blue-400 to-violet-400',
              )}
            >
              First Companion
            </span>
          </h1>
          <p className="wrap-safe max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
            Pick one of the four{' '}
            <span className={cn('font-medium', isUnifiedNebula ? 'text-[#F4DDA0]' : 'text-sky-300')}>
              Normal
            </span>{' '}
            starters to begin your journey. Maintain daily streaks to unlock rare{' '}
            <span className="font-medium text-amber-300">Mythical</span> companions
            randomly.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-8 lg:col-span-7 xl:col-span-8">
            <section aria-labelledby="normal-pets-heading" className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/15 pb-2.5">
                <h2
                  id="normal-pets-heading"
                  className="font-display text-lg font-semibold text-sky-200"
                >
                  Normal Pets
                </h2>
                <span className="text-xs font-medium text-sky-300/90">
                  {normalPets.length} Unlocked Starters
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {normalPets.map((pet) => (
                  <PetCard
                    key={pet.id}
                    pet={pet}
                    isSelected={pet.id === selectedPetId}
                    onSelect={handleSelectPet}
                  />
                ))}
              </div>
            </section>

            <section aria-labelledby="mythical-pets-heading" className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/15 pb-2.5">
                <h2
                  id="mythical-pets-heading"
                  className="font-display text-lg font-semibold text-amber-200"
                >
                  Mythical Pets
                </h2>
                <span className="text-xs font-medium text-violet-300/90">
                  {mythicalPets.length} Locked · Unlock via Streaks
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {mythicalPets.map((pet) => (
                  <PetCard
                    key={pet.id}
                    pet={pet}
                    isSelected={false}
                    isLocked
                    onSelect={handleSelectPet}
                  />
                ))}
              </div>
            </section>
          </div>

          <aside className="lg:col-span-5 xl:col-span-4">
            <PetPreviewPanel
              pet={selectedPet}
              customName={customName}
              onCustomNameChange={handleCustomNameChange}
              nameError={nameError}
              onOpenConfirm={handleOpenConfirm}
            />
          </aside>
        </div>
      </main>

      <PetConfirmationModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmCompanion}
        pet={selectedPet}
        customName={customName}
      />
    </div>
  )
}
