import { Card } from '../components/ui/Card.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

/**
 * Placeholder Dashboard page for Session 03 navigation verification.
 */
export function Dashboard() {
  useDocumentTitle('Dashboard')

  return (
    <Card
      title="Dashboard"
      description="Overview of daily quests, active companion, and progression."
    >
      <p className="type-body">
        Dashboard content will be implemented in a future session.
      </p>
    </Card>
  )
}
