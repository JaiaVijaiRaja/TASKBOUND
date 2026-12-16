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
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useApp } from '../hooks/useApp.js'

/**
 * Dedicated first-pet selection page organized by rarity with live preview and naming.
 */
export function PetSelectionPage() {
  useDocumentTitle('Choose Your First Pet')
  const navigate = useNavigate()
  const { setActivePet } = useApp()

  const [selectedPetId, setSelectedPetId] = useState(PET_CATALOGUE[0].id)
  const [customName, setCustomName] = useState('')
  const [nameError, setNameError] = useState('')
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  const normalPets = useMemo(
    () => PET_CATALOGUE.filter((pet) => pet.rarity === PET_RARITIES.NORMAL),
    [],
  )
  const mythicalPets = useMemo(
    () => PET_CATALOGUE.filter((pet) => pet.rarity === PET_RARITIES.MYTHICAL),
    [],
  )

  const selectedPet = useMemo(
    () => PET_CATALOGUE.find((pet) => pet.id === selectedPetId) ?? PET_CATALOGUE[0],
    [selectedPetId],
  )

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

  const handleConfirmCompanion = () => {
    setActivePet({
      petId: selectedPet.id,
      customName: customName.trim(),
      stage: selectedPet.initialStage,
      currentXp: 0,
      nextEvolutionXp: 250,
    })
    setIsConfirmOpen(false)
    navigate(ROUTES.DASHBOARD)
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-bg-primary text-text-primary">
      <header className="border-b border-border-subtle bg-bg-secondary/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandMark />
          <Badge variant="secondary">First Companion</Badge>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-8 space-y-2">
          <h1 className="type-display">Choose Your First Companion</h1>
          <p className="type-body max-w-2xl">
            Explore the initial TASKBOUND species, select a companion that fits
            your journey, and give it a custom name.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-8 lg:col-span-7 xl:col-span-8">
            <section aria-labelledby="normal-pets-heading" className="space-y-4">
              <div className="flex items-center justify-between border-b border-border-subtle pb-2.5">
                <h2 id="normal-pets-heading" className="type-section-heading">
                  Normal Pets
                </h2>
                <span className="type-caption">{normalPets.length} Species</span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {normalPets.map((pet) => (
                  <PetCard
                    key={pet.id}
                    pet={pet}
                    isSelected={pet.id === selectedPetId}
                    onSelect={setSelectedPetId}
                  />
                ))}
              </div>
            </section>

            <section aria-labelledby="mythical-pets-heading" className="space-y-4">
              <div className="flex items-center justify-between border-b border-border-subtle pb-2.5">
                <h2 id="mythical-pets-heading" className="type-section-heading">
                  Mythical Pets
                </h2>
                <span className="type-caption">{mythicalPets.length} Species</span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {mythicalPets.map((pet) => (
                  <PetCard
                    key={pet.id}
                    pet={pet}
                    isSelected={pet.id === selectedPetId}
                    onSelect={setSelectedPetId}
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
