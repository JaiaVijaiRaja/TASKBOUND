import { History, Sparkles } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'

function formatTransactionDate(timestamp) {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

/**
 * Displays chronological XP reward transactions earned from completed tasks.
 */
export function XpHistoryCard({ transactions = [] }) {
  const recentTransactions = transactions.slice(0, 6)

  return (
    <Card
      title="XP Activity"
      description="Recent XP earned from completed tasks."
    >
      {recentTransactions.length === 0 ? (
        <EmptyState
          icon={History}
          title="No XP earned yet"
          description="Complete a pending task while an active companion is selected to earn +10 XP."
        />
      ) : (
        <ul className="divide-y divide-border-subtle">
          {recentTransactions.map((tx) => (
            <li
              key={tx.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="truncate text-sm font-medium text-text-primary">
                  {tx.taskTitle}
                </p>
                <p className="text-xs text-text-muted">
                  Awarded to <span className="text-text-secondary">{tx.petName}</span>
                  {' · '}
                  {formatTransactionDate(tx.timestamp)}
                </p>
              </div>

              <Badge variant="primary">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>+{tx.xpAmount} XP</span>
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
