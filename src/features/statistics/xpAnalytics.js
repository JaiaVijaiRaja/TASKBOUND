import { getUserTimeZone } from '../streaks/streakDateUtils.js'
import { isTimestampInDateRange } from './dateRangeUtils.js'

/**
 * Deduplicates XP transactions by ID and computes lifetime vs. period XP analytics.
 */
export function computeXpAnalytics({
  xpTransactions = [],
  ownedPets = [],
  bounds,
  timeZone = getUserTimeZone(),
}) {
  const seenIds = new Set()
  const uniqueTransactions = []

  for (const tx of xpTransactions) {
    if (!tx || !tx.id || seenIds.has(tx.id)) continue
    seenIds.add(tx.id)
    uniqueTransactions.push(tx)
  }

  const totalLifetimeBalance = ownedPets.reduce(
    (sum, pet) => sum + (pet.currentXp ?? 0),
    0,
  )

  const totalHistoricalTxXp = uniqueTransactions.reduce(
    (sum, tx) => sum + (tx.xpAmount ?? 0),
    0,
  )

  const periodTransactions =
    bounds.startDateStr === null
      ? uniqueTransactions
      : uniqueTransactions.filter((tx) =>
          isTimestampInDateRange(tx.timestamp, bounds, timeZone),
        )

  const periodXpEarned = periodTransactions.reduce(
    (sum, tx) => sum + (tx.xpAmount ?? 0),
    0,
  )

  const xpByPet = ownedPets.map((pet) => {
    const periodEarned = periodTransactions
      .filter((tx) => (tx.ownedPetId || tx.petId) === pet.id)
      .reduce((sum, tx) => sum + (tx.xpAmount ?? 0), 0)

    return {
      key: pet.id,
      label: pet.customName,
      speciesName: pet.species?.name ?? '',
      value: pet.currentXp ?? 0,
      periodEarned,
    }
  })

  return {
    totalLifetimeBalance,
    totalHistoricalTxXp,
    periodXpEarned,
    xpByPet,
    periodTransactions: periodTransactions.slice(0, 10),
  }
}
