import { AlertTriangle } from 'lucide-react'
import { Modal } from '../../components/ui/Modal.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'

/**
 * Confirmation modal before permanently deleting multiple selected tasks.
 */
export function BulkDeleteModal({
  isOpen,
  selectedCount,
  isDeleting,
  onClose,
  onConfirm,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={isDeleting ? undefined : onClose}
      title="Delete Selected Tasks"
      description="This action cannot be undone."
      footer={
        <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row sm:items-center">
          <SecondaryButton
            size="sm"
            disabled={isDeleting}
            onClick={onClose}
            className="min-h-11 w-full sm:min-h-0 sm:w-auto"
          >
            Cancel
          </SecondaryButton>
          <PrimaryButton
            size="sm"
            loading={isDeleting}
            disabled={isDeleting || selectedCount === 0}
            onClick={onConfirm}
            className="min-h-11 w-full bg-error text-white hover:bg-error/90 sm:min-h-0 sm:w-auto"
          >
            Delete {selectedCount} {selectedCount === 1 ? 'Task' : 'Tasks'}
          </PrimaryButton>
        </div>
      }
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-error/30 bg-error/10 text-error">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="wrap-safe type-body">
          Are you sure you want to permanently delete{' '}
          <span className="font-semibold text-text-primary">
            {selectedCount} {selectedCount === 1 ? 'selected task' : 'selected tasks'}
          </span>
          ?
        </p>
      </div>
    </Modal>
  )
}
