import { Sparkles } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { InputField } from '../../components/ui/InputField.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { PetArtwork } from './PetArtwork.jsx'
import { PET_RARITIES } from './petCatalogue.js'

/**
 * Interactive preview and naming panel for the currently selected pet species.
 */
export function PetPreviewPanel({
  pet,
  customName,
  onCustomNameChange,
  nameError,
  onOpenConfirm,
}) {
  const isMythical = pet.rarity === PET_RARITIES.MYTHICAL
  const displayTitle = customName.trim() || pet.name

  const handleSubmit = (event) => {
    event.preventDefault()
    onOpenConfirm()
  }

  return (
    <Card
      title="Companion Preview"
      description="Review your selection and give your companion a name."
      className="lg:sticky lg:top-8"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div className="flex flex-col items-center rounded-xl border border-border-subtle bg-bg-secondary/70 p-6 text-center">
          <PetArtwork pet={pet} size="lg" />

          <div className="mt-4 space-y-1.5">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Badge variant={isMythical ? 'secondary' : 'primary'}>
                {pet.rarity}
              </Badge>
              <Badge variant="neutral">Stage: {pet.initialStage}</Badge>
            </div>

            <h2 className="pt-1 text-lg font-semibold text-text-primary">
              {displayTitle}
            </h2>
            {customName.trim() && (
              <p className="text-xs text-text-muted">Species: {pet.name}</p>
            )}
          </div>

          <p className="mt-3 text-xs leading-relaxed text-text-secondary">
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
          className="w-full"
        >
          Confirm Companion
        </PrimaryButton>
      </form>
    </Card>
  )
}
