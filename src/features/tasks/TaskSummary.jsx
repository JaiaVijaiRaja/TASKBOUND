/**
 * Compact summary metrics for the task workspace.
 */
export function TaskSummary({ summary }) {
  const items = [
    { label: 'Total Tasks', value: summary.total, tone: 'text-text-primary' },
    { label: 'Pending', value: summary.pending, tone: 'text-accent-primary-soft' },
    { label: 'Completed', value: summary.completed, tone: 'text-success' },
    { label: 'Due Today', value: summary.todayCount, tone: 'text-accent-secondary-soft' },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-border-subtle bg-bg-card px-4 py-3.5"
        >
          <p className="text-xs font-medium text-text-muted">{item.label}</p>
          <p className={`mt-1 text-xl font-semibold tabular-nums ${item.tone}`}>
            {item.value}
          </p>
        </div>
      ))}
    </div>
  )
}
