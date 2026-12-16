import { Card } from '../../components/ui/Card.jsx'
import { ProgressBar } from '../../components/ui/ProgressBar.jsx'

function getProgressMessage(completed, total) {
  if (total === 0) return 'Add tasks to begin tracking your daily progress.'
  const ratio = completed / total
  if (ratio >= 1) return 'All planned tasks complete. Great consistency today.'
  if (ratio >= 0.5) return 'Strong progress—keep your momentum going.'
  return 'Steady start. Every completed task moves your journey forward.'
}

/**
 * Compact daily task completion summary card.
 */
export function DailyProgressCard({ completed = 0, total = 0 }) {
  return (
    <Card
      title="Daily Progress"
      description="Summary of today's task completion (preview)."
    >
      <div className="space-y-3">
        <ProgressBar
          label="Tasks Completed"
          value={completed}
          max={total || 1}
          valueText={`${completed} of ${total} tasks`}
          variant="success"
        />
        <p className="text-xs text-text-secondary">
          {getProgressMessage(completed, total)}
        </p>
      </div>
    </Card>
  )
}
