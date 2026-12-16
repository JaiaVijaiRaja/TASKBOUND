import { Card } from '../../components/ui/Card.jsx'

function formatFullDate(iso) {
  if (!iso) return 'Unavailable'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Unavailable'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

/**
 * Displays structured account details with clear read-only indicators for future Supabase fields.
 */
export function ProfileInformation({ profile, activePet }) {
  const rows = [
    { label: 'Display Name', value: profile.displayName },
    {
      label: 'Email Address',
      value: profile.email,
      note: 'Email updates require Supabase Auth',
    },
    { label: 'Account Created', value: formatFullDate(profile.createdAt) },
    {
      label: 'Active Companion',
      value: activePet ? `${activePet.customName} (${activePet.stage})` : 'None selected',
    },
  ]

  return (
    <Card
      title="Profile Information"
      description="Personal identity and workspace summary."
    >
      <dl className="divide-y divide-border-subtle">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex flex-col justify-between gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
          >
            <dt className="text-xs font-medium text-text-muted">{row.label}</dt>
            <dd className="text-right">
              <span className="text-sm font-medium text-text-primary">
                {row.value}
              </span>
              {row.note && (
                <span className="block text-[11px] text-text-muted">
                  {row.note}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
