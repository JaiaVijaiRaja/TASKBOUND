import { Card } from '../components/ui/Card.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

/**
 * Placeholder Statistics page for Session 03 navigation verification.
 */
export function Statistics() {
  useDocumentTitle('Statistics')

  return (
    <Card
      title="Statistics"
      description="Track XP history, completion rates, and streak consistency."
    >
      <p className="type-body">
        Productivity analytics and streak metrics will be implemented in a future session.
      </p>
    </Card>
  )
}
