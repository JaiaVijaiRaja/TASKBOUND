import { Card } from '../components/ui/Card.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

/**
 * Placeholder My Pets page for Session 03 navigation verification.
 */
export function MyPets() {
  useDocumentTitle('My Pets')

  return (
    <Card
      title="My Pets"
      description="View unlocked companions, active pet status, and evolution stages."
    >
      <p className="type-body">
        Companion collection and evolution will be implemented in a future session.
      </p>
    </Card>
  )
}
