import test from 'node:test'
import assert from 'node:assert/strict'
import { STREAK_MILESTONES } from '../src/features/pets/milestoneConfig.js'
import { PET_CATALOGUE, PET_RARITIES } from '../src/features/pets/petCatalogue.js'
import {
  classifyPetCollection,
  formatLockedSpeciesUnlockHint,
  getEligibleMilestonesForSpecies,
  getMilestoneStatuses,
} from '../src/features/pets/petGalleryUtils.js'

test('1. Complete catalogue contains 4 Normal and 6 Mythical species with valid metadata', () => {
  assert.equal(PET_CATALOGUE.length, 10)
  const normal = PET_CATALOGUE.filter((p) => p.rarity === PET_RARITIES.NORMAL)
  const mythical = PET_CATALOGUE.filter((p) => p.rarity === PET_RARITIES.MYTHICAL)
  assert.equal(normal.length, 4)
  assert.equal(mythical.length, 6)
  for (const species of PET_CATALOGUE) {
    assert.ok(species.id && species.name && species.initialStage)
  }
})

test('2 & 3. classifyPetCollection partitions owned vs locked without duplicates', () => {
  const emptyResult = classifyPetCollection([])
  assert.equal(emptyResult.availablePets.length, 0)
  assert.equal(emptyResult.lockedSpecies.length, 10)

  const owned = [
    { id: 'op-1', speciesId: 'cat', customName: 'Luna', isActive: true },
    { id: 'op-2', speciesId: 'phoenix', customName: 'Blaze', isActive: false },
    // Duplicate species record should not produce duplicate gallery cards
    { id: 'op-3', speciesId: 'cat', customName: 'Luna Dup', isActive: false },
  ]
  const partialResult = classifyPetCollection(owned)
  assert.equal(partialResult.availablePets.length, 2)
  assert.equal(partialResult.lockedSpecies.length, 8)
  assert.equal(
    partialResult.lockedSpecies.some((s) => s.id === 'cat' || s.id === 'phoenix'),
    false,
  )
  assert.equal(
    partialResult.availablePets.find((p) => p.isActive)?.speciesId,
    'cat',
  )

  const allOwned = PET_CATALOGUE.map((s, idx) => ({
    id: `op-${idx}`,
    speciesId: s.id,
    customName: s.name,
    isActive: idx === 0,
  }))
  const fullResult = classifyPetCollection(allOwned)
  assert.equal(fullResult.availablePets.length, 10)
  assert.equal(fullResult.lockedSpecies.length, 0)
})

test('4 & 5. Streak milestone rules match backend SQL pools and avoid guaranteed-pet promises', () => {
  const byId = Object.fromEntries(STREAK_MILESTONES.map((m) => [m.id, m]))
  assert.deepEqual(byId['streak-3'].rarityFilter, [])
  assert.equal(byId['streak-3'].rewardType, 'bonus')

  for (const id of ['streak-7', 'streak-14', 'streak-30']) {
    assert.deepEqual(byId[id].rarityFilter, [
      PET_RARITIES.NORMAL,
      PET_RARITIES.MYTHICAL,
    ])
  }

  for (const id of ['streak-60', 'streak-100']) {
    assert.deepEqual(byId[id].rarityFilter, [PET_RARITIES.MYTHICAL])
  }

  for (const milestone of STREAK_MILESTONES) {
    assert.equal(milestone.rewardLabel.toLowerCase().includes('guaranteed'), false)
    assert.equal(milestone.rewardDescription.toLowerCase().includes('guaranteed'), false)
  }
})

test('6 & 7. Normal vs Mythical eligibility and locked unlock hints reflect backend pools', () => {
  const cat = PET_CATALOGUE.find((p) => p.id === 'cat')
  const dragon = PET_CATALOGUE.find((p) => p.id === 'dragon')

  const catMilestones = getEligibleMilestonesForSpecies(cat).map((m) => m.streakDays)
  const dragonMilestones = getEligibleMilestonesForSpecies(dragon).map(
    (m) => m.streakDays,
  )

  assert.deepEqual(catMilestones, [7, 14, 30])
  assert.deepEqual(dragonMilestones, [7, 14, 30, 60, 100])

  const catHint = formatLockedSpeciesUnlockHint(cat)
  const dragonHint = formatLockedSpeciesUnlockHint(dragon)
  assert.ok(catHint.includes('7, 14, 30-day'))
  assert.ok(dragonHint.includes('7, 14, 30, 60, 100-day'))
  assert.equal(catHint.toLowerCase().includes('guaranteed'), false)
  assert.equal(dragonHint.toLowerCase().includes('guaranteed'), false)
})

test('8. getMilestoneStatuses marks claimed milestones accurately', () => {
  const statuses = getMilestoneStatuses([{ milestoneId: 'streak-3' }, { milestoneId: 'streak-7' }])
  assert.equal(statuses.find((m) => m.id === 'streak-3')?.isClaimed, true)
  assert.equal(statuses.find((m) => m.id === 'streak-7')?.isClaimed, true)
  assert.equal(statuses.find((m) => m.id === 'streak-14')?.isClaimed, false)
})
