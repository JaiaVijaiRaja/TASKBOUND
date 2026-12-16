import { resolveStageEntry } from './evolutionCalculator.js'

/**
 * Resolves stage-specific artwork metadata for any species and stage.
 */
export function resolvePetStageArtwork(speciesId, stageLabelOrId = 'baby') {
  const stageEntry = resolveStageEntry(speciesId, stageLabelOrId)
  if (!stageEntry) {
    return {
      artworkPath: `/pets/${speciesId}/baby/artwork.svg`,
      stageId: 'baby',
      stageLabel: 'Baby',
      stageOrder: 1,
    }
  }

  return {
    artworkPath: stageEntry.artworkPath,
    stageId: stageEntry.stageId,
    stageLabel: stageEntry.stageLabel,
    stageOrder: stageEntry.stageOrder,
  }
}
