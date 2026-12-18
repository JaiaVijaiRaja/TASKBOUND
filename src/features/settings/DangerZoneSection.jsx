import { useState } from 'react'
import { AlertTriangle, Trash2 } from 'lucide-react'
import { Card } from '../../components/ui/Card.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'
import { DeleteAccountModal } from './DeleteAccountModal.jsx'

/**
 * Danger Zone section placed at the bottom of Settings for permanent account deletion.
 */
export function DangerZoneSection() {
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <>
      <Card className="border-error/30">
        <div className="mb-4 flex items-center gap-2 border-b border-error/20 pb-3">
          <AlertTriangle className="h-4 w-4 text-error" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-error">Danger Zone</h3>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-text-primary">
              Delete Account
            </p>
            <p className="text-xs text-text-secondary">
              Permanently delete your TASKBOUND account and all associated data.
              This action cannot be undone.
            </p>
          </div>

          <SecondaryButton
            size="sm"
            leftIcon={Trash2}
            onClick={() => setIsModalOpen(true)}
            className="shrink-0 border-error/40 text-error hover:border-error hover:bg-error/10"
          >
            Delete Account
          </SecondaryButton>
        </div>
      </Card>

      <DeleteAccountModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  )
}
