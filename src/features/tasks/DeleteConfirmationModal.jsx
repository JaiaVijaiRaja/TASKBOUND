import { Modal } from '../../components/ui/Modal.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'

/**
 * Confirmation dialog shown before permanently deleting a task.
 */
export function DeleteConfirmationModal({ task, onClose, onConfirm }) {
  return (
    <Modal
      isOpen={Boolean(task)}
      onClose={onClose}
      title="Delete Task"
      description="This action cannot be undone."
      footer={
        <>
          <SecondaryButton size="sm" onClick={onClose}>
            Cancel
          </SecondaryButton>
          <PrimaryButton
            size="sm"
            onClick={onConfirm}
            className="bg-error hover:bg-error/90"
          >
            Delete Task
          </PrimaryButton>
        </>
      }
    >
      <p className="type-body">
        Are you sure you want to delete{' '}
        <span className="font-medium text-text-primary">
          {task?.title}
        </span>
        ?
      </p>
    </Modal>
  )
}
