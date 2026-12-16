import { Check } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { cn } from '../../utils/cn.js'
import { PetArtwork } from './PetArtwork.jsx'
import { PET_RARITIES } from './petCatalogue.js'

/**
 * Selectable species card displaying artwork, name, description, rarity, and selection state.
 */
export function PetCard({ pet, isSelected, onSelect }) {
  const isMythical = pet.rarity === PET_RARITIES.MYTHICAL

  return (
    <button
      type="button"
      onClick={() => onSelect(pet.id)}
      aria-pressed={isSelected}
      className={cn(
        'group relative flex h-full w-full flex-col items-start rounded-xl border p-4 text-left transition-all duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary',
        isSelected
          ? 'border-accent-primary bg-bg-elevated shadow-[0_0_0_1px_rgba(59,130,246,0.35)]'
          : 'border-border-subtle bg-bg-card hover:border-border-strong hover:bg-bg-elevated/60',
      )}
    >
      <div className="flex w-full items-start justify-between gap-3">
        <PetArtwork pet={pet} size="md" />

        <div className="flex items-center gap-2">
          <Badge variant={isMythical ? 'secondary' : 'primary'}>
            {pet.rarity}
          </Badge>
          <span
            aria-hidden="true"
            className={cn(
              'flex h-5 w-5 items-center justify-center rounded-full border transition-colors duration-150',
              isSelected
                ? 'border-accent-primary bg-accent-primary text-text-primary'
                : 'border-border-strong bg-bg-secondary text-transparent',
            )}
          >
            <Check className="h-3 w-3 stroke-[2.5]" />
          </span>
        </div>
      </div>

      <div className="mt-4 space-y-1.5">
        <h3 className="text-sm font-semibold text-text-primary">{pet.name}</h3>
        <p className="text-xs leading-relaxed text-text-secondary">
          {pet.description}
        </p>
      </div>
    </button>
  )
}
