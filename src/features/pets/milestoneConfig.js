import { PET_RARITIES } from './petCatalogue.js'

/**
 * Centralized, configurable streak milestone catalogue.
 * Adjust streak thresholds or reward categories here without touching UI or service logic.
 */
export const STREAK_MILESTONES = [
  {
    id: 'streak-3',
    streakDays: 3,
    title: '3-Day Consistency',
    rewardLabel: 'Bonus reward',
    rewardType: 'bonus',
    rarityFilter: [],
  },
  {
    id: 'streak-7',
    streakDays: 7,
    title: '7-Day Streak',
    rewardLabel: 'Random pet',
    rewardType: 'pet',
    rarityFilter: [PET_RARITIES.NORMAL, PET_RARITIES.MYTHICAL],
  },
  {
    id: 'streak-14',
    streakDays: 14,
    title: '14-Day Streak',
    rewardLabel: 'Random pet',
    rewardType: 'pet',
    rarityFilter: [PET_RARITIES.NORMAL, PET_RARITIES.MYTHICAL],
  },
  {
    id: 'streak-30',
    streakDays: 30,
    title: '30-Day Streak',
    rewardLabel: 'Rare pet',
    rewardType: 'pet',
    rarityFilter: [PET_RARITIES.NORMAL, PET_RARITIES.MYTHICAL],
  },
  {
    id: 'streak-60',
    streakDays: 60,
    title: '60-Day Streak',
    rewardLabel: 'Special mythical pet',
    rewardType: 'pet',
    rarityFilter: [PET_RARITIES.MYTHICAL],
  },
  {
    id: 'streak-100',
    streakDays: 100,
    title: '100-Day Streak',
    rewardLabel: 'Legendary pet',
    rewardType: 'pet',
    rarityFilter: [PET_RARITIES.MYTHICAL],
  },
]

/**
 * Returns the next unclaimed streak milestone.
 */
export function getNextStreakMilestone(claimedMilestones = []) {
  const claimedIds = new Set(claimedMilestones.map((m) => m.milestoneId))
  return STREAK_MILESTONES.find((milestone) => !claimedIds.has(milestone.id)) ?? null
}
