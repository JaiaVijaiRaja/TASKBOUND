import { useState } from 'react'
import { AlertCircle, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { EmptyState } from '../components/ui/EmptyState.jsx'
import { PrimaryButton } from '../components/ui/PrimaryButton.jsx'
import { ROUTES } from '../constants/app.js'
import { CollectionSummary } from '../features/pets/CollectionSummary.jsx'
import { OwnedPetCard } from '../features/pets/OwnedPetCard.jsx'
import { PetDetailsModal } from '../features/pets/PetDetailsModal.jsx'
import { useApp } from '../hooks/useApp.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

/**
 * Dedicated My Pets collection page displaying owned companions, summary stats,
 * pet details inspection, and active companion switching.
 */
export function MyPets() {
  useDocumentTitle('My Pets')
  const navigate = useNavigate()
  const {
    ownedPets,
    activePet,
    collectionError,
    evolutionHistory,
    switchActivePet,
  } = useApp()
  const [inspectedPetId, setInspectedPetId] = useState(null)

  const inspectedPet =
    ownedPets.find((pet) => pet.id === inspectedPetId) ?? null

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-border-subtle pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h2 className="type-page-heading">My Pets</h2>
          <p className="type-body">
            Manage your companion collection. Only one companion can be active at a
            time, and each pet retains its own XP.
          </p>
        </div>
      </div>

      {collectionError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-xs text-error"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{collectionError}</span>
        </div>
      )}

      <CollectionSummary ownedPets={ownedPets} activePet={activePet} />

      {ownedPets.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="Your companion collection is empty"
          description="Select your first companion to begin earning XP and unlocking additional pets through streak milestones."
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
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ownedPets.map((ownedPet) => (
            <OwnedPetCard
              key={ownedPet.id}
              ownedPet={ownedPet}
              onInspect={(pet) => setInspectedPetId(pet.id)}
              onActivate={switchActivePet}
            />
          ))}
        </div>
      )}

      <PetDetailsModal
        ownedPet={inspectedPet}
        evolutionHistory={evolutionHistory}
        onClose={() => setInspectedPetId(null)}
        onActivate={switchActivePet}
      />
    </div>
  )
}
