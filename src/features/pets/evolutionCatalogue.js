import { EVOLUTION_STAGES, getThresholdsForSpecies } from './evolutionConfig.js'
import { PET_CATALOGUE } from './petCatalogue.js'

const SPECIES_STAGE_DATA = {
  cat: [
    { name: 'Kitten', description: 'Curious and alert, watching your earliest focus sessions.' },
    { name: 'Alley Prowler', description: 'Nimble and sharp, thriving on steady daily routines.' },
    { name: 'Dusk Stalker', description: 'Disciplined and poised, moving effortlessly through priorities.' },
    { name: 'Shadow Lynx', description: 'A quiet guardian of deep work and unbroken consistency.' },
    { name: 'Astral Bastet', description: 'An apex feline spirit radiating calm, unshakeable mastery.' },
  ],
  dog: [
    { name: 'Pup', description: 'Eager and loyal, ready to stand beside your first quests.' },
    { name: 'Trail Hound', description: 'Energetic and dependable, keeping pace with daily tasks.' },
    { name: 'Iron Shepherd', description: 'Steadfast and protective of your hard-earned momentum.' },
    { name: 'Vanguard Mastiff', description: 'A seasoned sentinel forged by weeks of discipline.' },
    { name: 'Celestial Cerberus', description: 'A legendary guardian of unwavering resolve and focus.' },
  ],
  fish: [
    { name: 'Fry', description: 'Small and serene, drifting calmly into a structured routine.' },
    { name: 'Stream Koi', description: 'Graceful and persistent, swimming steadily against distraction.' },
    { name: 'Tidefin', description: 'Swift and adaptive, navigating complex workloads with ease.' },
    { name: 'Reef Sovereign', description: 'Commanding the currents of deep, uninterrupted concentration.' },
    { name: 'Abyssal Leviathan', description: 'A mythic tide-bringer born from relentless daily mastery.' },
  ],
  lion: [
    { name: 'Cub', description: 'Young and fearless, taking its first steps into daily quests.' },
    { name: 'Savanna Striker', description: 'Growing bolder with every high-priority task completed.' },
    { name: 'Maneheart', description: 'Courageous and focused, leading each day with purpose.' },
    { name: 'Sunfire Monarch', description: 'A commanding presence that turns ambition into action.' },
    { name: 'Sovereign Solaris', description: 'A legendary solar ruler crowned by long-term discipline.' },
  ],
  phoenix: [
    { name: 'Ash Chick', description: 'A warm spark of potential nestled in quiet embers.' },
    { name: 'Emberwing', description: 'Rising steadily with each completed task and renewed focus.' },
    { name: 'Flameweaver', description: 'Channeling resilient energy through challenging days.' },
    { name: 'Solaris Raptor', description: 'Radiant and unstoppable, soaring above setbacks.' },
    { name: 'Eternal Cinder', description: 'An immortal phoenix of pure renewal and mastery.' },
  ],
  unicorn: [
    { name: 'Star Foal', description: 'Gentle and perceptive, attuned to clear intentions.' },
    { name: 'Glimmer Colt', description: 'Swift and bright, cutting through daily clutter.' },
    { name: 'Moonhorn', description: 'Focused and serene, bringing order to complex work.' },
    { name: 'Astral Charger', description: 'A noble steed of clarity and disciplined execution.' },
    { name: 'Celestial Paragon', description: 'A legendary beacon of precision and enduring grace.' },
  ],
  dragon: [
    { name: 'Hatchling', description: 'Tiny scales gleaming with the promise of ancient strength.' },
    { name: 'Ember Drake', description: 'Growing sharper and more formidable with every quest.' },
    { name: 'Sky Wyrm', description: 'Commanding the horizon through steady, disciplined effort.' },
    { name: 'Obsidian Wyvern', description: 'Armored in focus and fueled by accumulated mastery.' },
    { name: 'Apex Elder Dragon', description: 'A towering legend forged by extraordinary consistency.' },
  ],
  'shadow-wolf': [
    { name: 'Dusk Pup', description: 'Quiet and observant, tracking goals in the twilight.' },
    { name: 'Night Runner', description: 'Agile and tireless across long stretches of deep work.' },
    { name: 'Umbral Stalker', description: 'Locked onto priorities with unwavering precision.' },
    { name: 'Eclipse Alpha', description: 'A commanding pack leader of nocturnal focus.' },
    { name: 'Umbral Fenrir', description: 'A mythical wolf of the void, unmatched in resolve.' },
  ],
  'nine-tailed-fox': [
    { name: 'Kit', description: 'Clever and curious, learning the rhythm of your workflow.' },
    { name: 'Misttail', description: 'Nimble and perceptive, spotting smarter paths forward.' },
    { name: 'Veilweaver', description: 'Strategic and composed under demanding deadlines.' },
    { name: 'Arcane Vulpine', description: 'Wielding sharp insight earned through consistent execution.' },
    { name: 'Celestial Kitsune', description: 'An ascended nine-tailed sage of strategy and mastery.' },
  ],
  'spirit-deer': [
    { name: 'Fawn', description: 'Gentle and balanced, bringing calm to your first tasks.' },
    { name: 'Grove Runner', description: 'Steady and grounded, nurturing sustainable daily habits.' },
    { name: 'Antlered Warden', description: 'Poised and resilient, protecting long-term equilibrium.' },
    { name: 'Sylvan Sentinel', description: 'A serene guardian of clarity and purposeful pace.' },
    { name: 'Astral Stag', description: 'A luminous spirit of harmony and enduring achievement.' },
  ],
}

function buildEvolutionCatalogue() {
  const catalogue = {}

  for (const species of PET_CATALOGUE) {
    const stageEntries = SPECIES_STAGE_DATA[species.id] ?? []
    const thresholds = getThresholdsForSpecies(species.id, species.rarity)

    catalogue[species.id] = EVOLUTION_STAGES.map((stage, idx) => {
      const details = stageEntries[idx] ?? {
        name: `${species.name} (${stage.label})`,
        description: species.description,
      }

      return {
        speciesId: species.id,
        stageId: stage.id,
        stageLabel: stage.label,
        stageOrder: stage.order,
        displayName: details.name,
        description: details.description,
        requiredXp: thresholds[stage.id] ?? 0,
        artworkPath: `/pets/${species.id}/${stage.id}/artwork.svg`,
      }
    })
  }

  return catalogue
}

/**
 * Centralized species-specific 5-stage evolution catalogue.
 */
export const EVOLUTION_CATALOGUE = buildEvolutionCatalogue()
