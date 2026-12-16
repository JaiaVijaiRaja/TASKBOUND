import { Card } from '../components/ui/Card.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

/**
 * Placeholder My Tasks page for Session 03 navigation verification.
 */
export function Tasks() {
  useDocumentTitle('My Tasks')

  return (
    <Card
      title="My Tasks"
      description="Manage daily quests, priorities, and completion rewards."
    >
      <p className="type-body">
        Task management will be implemented in a future session.
      </p>
    </Card>
  )
}
