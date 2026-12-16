import {
  Cat,
  Crown,
  Dog,
  Fish,
  Flame,
  Moon,
  Shield,
  Sparkles,
  Star,
  Wind,
} from 'lucide-react'
import { PET_RARITIES } from './petCatalogue.js'
import { cn } from '../../utils/cn.js'

const SPECIES_ICONS = {
  cat: Cat,
  dog: Dog,
  fish: Fish,
  lion: Crown,
  phoenix: Flame,
  unicorn: Star,
  dragon: Shield,
  'shadow-wolf': Moon,
  'nine-tailed-fox': Sparkles,
  'spirit-deer': Wind,
}

const SIZE_CLASSES = {
  sm: 'h-12 w-12 rounded-lg',
  md: 'h-20 w-20 rounded-xl',
  lg: 'h-28 w-28 rounded-2xl',
}

const ICON_SIZE_CLASSES = {
  sm: 'h-5 w-5',
  md: 'h-8 w-8',
  lg: 'h-11 w-11',
}

/**
 * Consistent dark-fantasy emblem placeholder for pet species artwork.
 * Can be replaced with final SVG/PNG illustrations via `pet.image` later.
 */
export function PetArtwork({ pet, size = 'md', className }) {
  const Icon = SPECIES_ICONS[pet.id] ?? Sparkles
  const isMythical = pet.rarity === PET_RARITIES.MYTHICAL

  return (
    <div
      className={cn(
        'relative flex shrink-0 items-center justify-center border bg-bg-secondary transition-colors duration-200',
        isMythical
          ? 'border-accent-secondary/35 text-accent-secondary-soft'
          : 'border-accent-primary/35 text-accent-primary-soft',
        SIZE_CLASSES[size] ?? SIZE_CLASSES.md,
        className,
      )}
      aria-label={`${pet.name} companion artwork`}
    >
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-1.5 rounded-[inherit] border opacity-35',
          isMythical ? 'border-accent-secondary/50' : 'border-accent-primary/50',
        )}
      />
      <Icon
        className={cn('relative', ICON_SIZE_CLASSES[size] ?? ICON_SIZE_CLASSES.md)}
        aria-hidden="true"
      />
    </div>
  )
}
