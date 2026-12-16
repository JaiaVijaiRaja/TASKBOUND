import { EVOLUTION_CATALOGUE } from './evolutionCatalogue.js'

/**
 * Returns the ordered 5-stage evolution path for a species, or [] if invalid.
 */
export function getSpeciesEvolutionPath(speciesId) {
  const path = EVOLUTION_CATALOGUE[speciesId]
  return Array.isArray(path) ? path : []
}

/**
 * Safely resolves a stage entry by stageId or stageLabel, defaulting to Baby if invalid.
 */
export function resolveStageEntry(speciesId, stageLabelOrId) {
  const path = getSpeciesEvolutionPath(speciesId)
  if (path.length === 0) return null

  const normalized = String(stageLabelOrId || '').toLowerCase()
  return (
    path.find(
      (entry) =>
        entry.stageId === normalized ||
        entry.stageLabel.toLowerCase() === normalized,
    ) ?? path[0]
  )
}

/**
 * Calculates current evolution stage, next stage, and progress metrics from cumulative lifetime XP.
 */
export function calculateEvolutionProgress(speciesId, lifetimeXp = 0) {
  const path = getSpeciesEvolutionPath(speciesId)
  if (path.length === 0) {
    return {
      isValid: false,
      currentStage: null,
      nextStage: null,
      currentXp: 0,
      xpRequiredForNext: 0,
      xpIntoCurrentStage: 0,
      xpSpanToNext: 0,
      progressPercent: 0,
      isLegendary: false,
    }
  }

  const safeXp =
    typeof lifetimeXp === 'number' && Number.isFinite(lifetimeXp) && lifetimeXp >= 0
      ? lifetimeXp
      : 0

  let currentIndex = 0
  for (let i = 0; i < path.length; i += 1) {
    if (safeXp >= path[i].requiredXp) {
      currentIndex = i
    }
  }

  const currentStage = path[currentIndex]
  const nextStage = currentIndex < path.length - 1 ? path[currentIndex + 1] : null
  const isLegendary = nextStage === null

  if (isLegendary) {
    return {
      isValid: true,
      currentStage,
      nextStage: null,
      currentXp: safeXp,
      xpRequiredForNext: currentStage.requiredXp,
      xpIntoCurrentStage: safeXp - currentStage.requiredXp,
      xpSpanToNext: 0,
      progressPercent: 100,
      isLegendary: true,
    }
  }

  const xpSpanToNext = Math.max(nextStage.requiredXp - currentStage.requiredXp, 1)
  const xpIntoCurrentStage = Math.max(safeXp - currentStage.requiredXp, 0)
  const progressPercent = Math.min(
    Math.round((xpIntoCurrentStage / xpSpanToNext) * 100),
    100,
  )

  return {
    isValid: true,
    currentStage,
    nextStage,
    currentXp: safeXp,
    xpRequiredForNext: nextStage.requiredXp,
    xpIntoCurrentStage,
    xpSpanToNext,
    progressPercent,
    isLegendary: false,
  }
}
