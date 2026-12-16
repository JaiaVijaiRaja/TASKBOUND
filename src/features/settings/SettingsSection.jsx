import { Card } from '../../components/ui/Card.jsx'

/**
 * Reusable settings section wrapper.
 */
export function SettingsSection({ title, description, children }) {
  return (
    <Card title={title} description={description}>
      <div className="divide-y divide-border-subtle">{children}</div>
    </Card>
  )
}
