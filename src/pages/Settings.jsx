import { Card } from '../components/ui/Card.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

/**
 * Placeholder Settings page for Session 03 navigation verification.
 */
export function Settings() {
  useDocumentTitle('Settings')

  return (
    <Card
      title="Settings"
      description="Configure account preferences, notifications, and workspace options."
    >
      <p className="type-body">
        Account and application settings will be implemented in a future session.
      </p>
    </Card>
  )
}
