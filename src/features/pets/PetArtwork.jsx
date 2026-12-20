import { useState } from 'react'
import { PawPrint } from 'lucide-react'
import { cn } from '../../utils/cn.js'
import { resolvePetStageArtwork } from './petArtworkResolver.js'
import { PET_RARITIES } from './petCatalogue.js'

const SIZE_CLASSES = {
  sm: 'h-12 w-12 rounded-lg',
  md: 'h-20 w-20 rounded-xl',
  lg: 'h-28 w-28 rounded-2xl',
}

const IMG_SIZE_CLASSES = {
  sm: 'h-10 w-10',
  md: 'h-16 w-16',
  lg: 'h-24 w-24',
}

const FALLBACK_ICON_CLASSES = {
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
 * Consistent stage-aware companion artwork rendering custom SVG illustrations
 * for all 10 TASKBOUND species, with resilient inline fallback if an asset fails to load.
 */
export function PetArtwork({ pet, stage = 'baby', size = 'md', className }) {
  const isMythical = pet.rarity === PET_RARITIES.MYTHICAL
  const stageMeta = resolvePetStageArtwork(pet.id, stage)
  const artworkSrc = `/pets/${pet.id}/baby/artwork.svg`
  const [failedSrc, setFailedSrc] = useState('')
  const hasError = failedSrc === artworkSrc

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

      {hasError ? (
        <div
          role="img"
          aria-label={`${pet.name} fallback emblem`}
          className="relative flex flex-col items-center justify-center gap-0.5"
        >
          <PawPrint
            className={FALLBACK_ICON_CLASSES[size] ?? FALLBACK_ICON_CLASSES.md}
            aria-hidden="true"
          />
        </div>
      ) : (
        <img
          src={artworkSrc}
          alt={`${pet.name} illustration`}
          decoding="async"
          onError={() => setFailedSrc(artworkSrc)}
          className={cn('relative object-contain', IMG_SIZE_CLASSES[size] ?? IMG_SIZE_CLASSES.md)}
        />
      )}
    </div>
  )
}
