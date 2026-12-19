import { useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, Lock, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '../components/ui/Badge.jsx'
import { EmptyState } from '../components/ui/EmptyState.jsx'
import { LoadingIndicator } from '../components/ui/LoadingIndicator.jsx'
import { PrimaryButton } from '../components/ui/PrimaryButton.jsx'
import { SecondaryButton } from '../components/ui/SecondaryButton.jsx'
import { ROUTES } from '../constants/app.js'
import { CollectionSummary } from '../features/pets/CollectionSummary.jsx'
import { LockedPetCard } from '../features/pets/LockedPetCard.jsx'
import { MilestoneRewardsPanel } from '../features/pets/MilestoneRewardsPanel.jsx'
import { OwnedPetCard } from '../features/pets/OwnedPetCard.jsx'
import { PetDetailsModal } from '../features/pets/PetDetailsModal.jsx'
import { classifyPetCollection } from '../features/pets/petGalleryUtils.js'
import { useApp } from '../hooks/useApp.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

/**
 * Complete Pet Collection Gallery displaying Available (owned) pets at the top,
 * Locked catalogue pets below, and transparent streak milestone reward pools.
 */
export function MyPets() {
  useDocumentTitle('My Pets')
  const navigate = useNavigate()
  const {
    isHydrating,
    retryHydration,
    ownedPets,
    activePet,
    collectionState,
    collectionError,
    evolutionHistory,
    effectiveCurrentStreak,
    switchActivePet,
  } = useApp()
  const [inspectedPetId, setInspectedPetId] = useState(null)

  const { availablePets, lockedSpecies, totalCatalogueCount } = useMemo(
    () => classifyPetCollection(ownedPets),
    [ownedPets],
  )

  const inspectedPet =
    availablePets.find((pet) => pet.id === inspectedPetId) ?? null

  if (isHydrating && availablePets.length === 0) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingIndicator size="lg" label="Loading your companion gallery..." />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 border-b border-border-subtle pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <h2 className="type-page-heading">My Pets</h2>
          <p className="type-body">
            Explore all {totalCatalogueCount} TASKBOUND companions. Only one
            unlocked companion can be active at a time, and each retains its own XP.
          </p>
        </div>
      </div>

      {collectionError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-xs text-error"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="wrap-safe">{collectionError}</span>
          </div>
          {retryHydration && (
            <SecondaryButton size="sm" onClick={retryHydration}>
              Retry
            </SecondaryButton>
          )}
        </div>
      )}

      <CollectionSummary ownedPets={availablePets} activePet={activePet} />

      {/* Section 1: Available Pets */}
      <section aria-labelledby="available-pets-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h3
              id="available-pets-heading"
              className="type-section-heading text-text-primary"
            >
              Available Pets
            </h3>
            <p className="type-caption">
              Companions you have unlocked and can set as your active partner.
            </p>
          </div>
          <Badge variant="success">
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            <span>{availablePets.length} Unlocked</span>
          </Badge>
        </div>

        {availablePets.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="No companions unlocked yet"
            description="Select your first Normal companion to begin earning XP and unlocking additional pets through streak milestones."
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
            {availablePets.map((ownedPet) => (
              <OwnedPetCard
                key={ownedPet.id}
                ownedPet={ownedPet}
                onInspect={(pet) => setInspectedPetId(pet.id)}
                onActivate={switchActivePet}
              />
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Locked Pets */}
      <section aria-labelledby="locked-pets-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h3
              id="locked-pets-heading"
              className="type-section-heading text-text-primary"
            >
              Locked Pets
            </h3>
            <p className="type-caption">
              Remaining catalogue species awaiting random streak milestone unlocks.
            </p>
          </div>
          <Badge variant="neutral">
            <Lock className="h-3 w-3" aria-hidden="true" />
            <span>{lockedSpecies.length} Locked</span>
          </Badge>
        </div>

        {lockedSpecies.length === 0 ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-success/30 bg-success/10 px-4 py-3.5 text-xs font-medium text-success">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Complete collection! You have unlocked every species in the TASKBOUND catalogue.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lockedSpecies.map((species) => (
              <LockedPetCard key={species.id} species={species} />
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Streak Milestone Rewards Transparency */}
      <MilestoneRewardsPanel
        claimedMilestones={collectionState?.claimedMilestones ?? []}
        currentStreak={effectiveCurrentStreak}
      />

      <PetDetailsModal
        ownedPet={inspectedPet}
        evolutionHistory={evolutionHistory}
        onClose={() => setInspectedPetId(null)}
        onActivate={switchActivePet}
      />
    </div>
  )
}
