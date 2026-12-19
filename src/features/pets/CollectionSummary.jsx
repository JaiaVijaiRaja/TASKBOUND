import { PET_CATALOGUE, PET_RARITIES } from './petCatalogue.js'

/**
 * 4-card summary of the user's pet collection.
 */
export function CollectionSummary({ ownedPets, activePet }) {
  const normalCount = ownedPets.filter(
    (p) => p.species.rarity === PET_RARITIES.NORMAL,
  ).length
  const mythicalCount = ownedPets.filter(
    (p) => p.species.rarity === PET_RARITIES.MYTHICAL,
  ).length

  const items = [
    {
      label: 'Total Pets Owned',
      value: `${ownedPets.length} / ${PET_CATALOGUE.length}`,
      tone: 'text-text-primary',
    },
    { label: 'Normal Pets', value: normalCount, tone: 'text-accent-primary-soft' },
    { label: 'Mythical Pets', value: mythicalCount, tone: 'text-accent-secondary-soft' },
    {
      label: 'Active Companion',
      value: activePet ? activePet.customName : 'None',
      tone: 'text-success',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="min-w-0 rounded-xl border border-border-subtle bg-bg-card px-4 py-3.5"
        >
          <p className="text-xs font-medium text-text-muted">{item.label}</p>
          <p className={`mt-1 truncate text-lg font-semibold tabular-nums ${item.tone}`}>
            {item.value}
          </p>
        </div>
      ))}
    </div>
  )
}
