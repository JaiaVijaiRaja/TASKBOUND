import { ProgressBar } from '../../components/ui/ProgressBar.jsx'

const BAR_VARIANT = {
  success: 'success',
  secondary: 'secondary',
  primary: 'primary',
  warning: 'primary',
  error: 'secondary',
  neutral: 'primary',
}

/**
 * Clean horizontal distribution breakdown with counts and percentages.
 */
export function DistributionList({ items = [], total = 0 }) {
  const safeTotal = total > 0 ? total : items.reduce((sum, i) => sum + i.count, 0)

  return (
    <div className="space-y-3.5">
      {items.map((item) => {
        const pct = safeTotal > 0 ? Math.round((item.count / safeTotal) * 100) : 0
        return (
          <ProgressBar
            key={item.key}
            label={item.label}
            value={item.count}
            max={safeTotal || 1}
            valueText={`${item.count} (${pct}%)`}
            variant={BAR_VARIANT[item.tone] ?? 'primary'}
          />
        )
      })}
    </div>
  )
}
