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
import { cn } from '../../utils/cn.js'
import { resolvePetStageArtwork } from './petArtworkResolver.js'
import { PET_RARITIES } from './petCatalogue.js'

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

const STAGE_RING_OPACITY = {
  1: 'opacity-25',
  2: 'opacity-40',
  3: 'opacity-55',
  4: 'opacity-75',
  5: 'opacity-95',
}

/**
 * Consistent stage-aware dark-fantasy emblem placeholder for pet species artwork.
 * Uses `resolvePetStageArtwork` so final SVG/PNG assets in public/pets/<species>/<stage>/
 * can drop in cleanly.
 */
export function PetArtwork({ pet, stage = 'baby', size = 'md', className }) {
  const Icon = SPECIES_ICONS[pet.id] ?? Sparkles
  const isMythical = pet.rarity === PET_RARITIES.MYTHICAL
  const stageMeta = resolvePetStageArtwork(pet.id, stage)

  return (
    <div
      data-artwork-path={stageMeta.artworkPath}
      data-stage={stageMeta.stageId}
      className={cn(
        'relative flex shrink-0 items-center justify-center border bg-bg-secondary transition-colors duration-200',
        isMythical
          ? 'border-accent-secondary/35 text-accent-secondary-soft'
          : 'border-accent-primary/35 text-accent-primary-soft',
        stageMeta.stageOrder >= 4 && 'ring-1 ring-inset ring-accent-secondary/30',
        SIZE_CLASSES[size] ?? SIZE_CLASSES.md,
        className,
      )}
      aria-label={`${pet.name} (${stageMeta.stageLabel}) companion artwork`}
    >
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-1.5 rounded-[inherit] border',
          isMythical ? 'border-accent-secondary/60' : 'border-accent-primary/60',
          STAGE_RING_OPACITY[stageMeta.stageOrder] ?? STAGE_RING_OPACITY[1],
        )}
      />
      <Icon
        className={cn('relative', ICON_SIZE_CLASSES[size] ?? ICON_SIZE_CLASSES.md)}
        aria-hidden="true"
      />
    </div>
  )
}
