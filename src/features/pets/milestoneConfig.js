import { PET_RARITIES } from './petCatalogue.js'

/**
 * Centralized streak milestone catalogue matching the backend
 * `claim_streak_pet_reward` PostgreSQL RPC rules.
 */
export const STREAK_MILESTONES = [
  {
    id: 'streak-3',
    streakDays: 3,
    title: '3-Day Streak',
    rewardLabel: 'Streak bonus',
    rewardDescription: 'Consistency bonus acknowledgement (no pet unlock).',
    rewardType: 'bonus',
    rarityFilter: [],
  },
  {
    id: 'streak-7',
    streakDays: 7,
    title: '7-Day Streak',
    rewardLabel: 'Random Normal or Mythical pet',
    rewardDescription:
      'Randomly selects one unowned Normal or Mythical companion from the eligible pool.',
    rewardType: 'pet',
    rarityFilter: [PET_RARITIES.NORMAL, PET_RARITIES.MYTHICAL],
  },
  {
    id: 'streak-14',
    streakDays: 14,
    title: '14-Day Streak',
    rewardLabel: 'Random Normal or Mythical pet',
    rewardDescription:
      'Randomly selects one unowned Normal or Mythical companion from the eligible pool.',
    rewardType: 'pet',
    rarityFilter: [PET_RARITIES.NORMAL, PET_RARITIES.MYTHICAL],
  },
  {
    id: 'streak-30',
    streakDays: 30,
    title: '30-Day Streak',
    rewardLabel: 'Random Normal or Mythical pet',
    rewardDescription:
      'Randomly selects one unowned Normal or Mythical companion from the eligible pool.',
    rewardType: 'pet',
    rarityFilter: [PET_RARITIES.NORMAL, PET_RARITIES.MYTHICAL],
  },
  {
    id: 'streak-60',
    streakDays: 60,
    title: '60-Day Streak',
    rewardLabel: 'Random Mythical pet',
    rewardDescription:
      'Randomly selects one unowned Mythical companion from the eligible pool.',
    rewardType: 'pet',
    rarityFilter: [PET_RARITIES.MYTHICAL],
  },
  {
    id: 'streak-100',
    streakDays: 100,
    title: '100-Day Streak',
    rewardLabel: 'Random Mythical pet',
    rewardDescription:
      'Randomly selects one unowned Mythical companion from the eligible pool.',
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
