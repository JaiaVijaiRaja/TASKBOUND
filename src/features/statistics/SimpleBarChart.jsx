import { BarChart3 } from 'lucide-react'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { cn } from '../../utils/cn.js'

/**
 * Clean, responsive, accessible bar chart built with semantic HTML and Tailwind CSS.
 */
export function SimpleBarChart({
  data = [],
  emptyTitle = 'No data available',
  emptyDescription = 'Complete tasks to populate this chart.',
  accent = 'primary',
  unit = '',
}) {
  const hasAnyValue = data.some((item) => item.value > 0)
  if (data.length === 0 || !hasAnyValue) {
    return (
      <EmptyState
        icon={BarChart3}
        title={emptyTitle}
        description={emptyDescription}
      />
    )
  }

  const maxValue = Math.max(...data.map((item) => item.value), 1)
  const barTone =
    accent === 'secondary'
      ? 'bg-accent-secondary/80 hover:bg-accent-secondary'
      : 'bg-accent-primary/80 hover:bg-accent-primary'

  return (
    <div className="space-y-3">
      <div
        role="img"
        aria-label="Bar chart"
        className="flex h-44 items-end gap-2 rounded-xl border border-border-subtle bg-bg-secondary/50 px-3 pb-3 pt-6"
      >
        {data.map((item) => {
          const heightPercent = Math.max(Math.round((item.value / maxValue) * 100), item.value > 0 ? 8 : 2)
          return (
            <div
              key={item.key}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
            >
              <span className="text-[11px] font-medium tabular-nums text-text-secondary">
                {item.value > 0 ? `${item.value}${unit}` : ''}
              </span>
              <div className="flex w-full flex-1 items-end justify-center">
                <div
                  title={`${item.label}: ${item.value}${unit}`}
                  style={{ height: `${heightPercent}%` }}
                  className={cn(
                    'w-full max-w-8 rounded-t-md transition-all duration-200',
                    item.value > 0 ? barTone : 'bg-border-subtle/50',
                  )}
                />
              </div>
              <span className="w-full truncate text-center text-[10px] text-text-muted">
                {item.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
