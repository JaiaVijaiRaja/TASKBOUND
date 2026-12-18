import { useState } from 'react'
import { AlertTriangle, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { InputField } from '../../components/ui/InputField.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'
import { ROUTES } from '../../constants/app.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useNotifications } from '../../hooks/useNotifications.js'
import { supabaseDataService } from '../../services/supabaseDataService.js'
import { clearUserLocalCaches } from '../../services/userCacheManager.js'
import {
  CONFIRMATION_PHRASE,
  isDeletionConfirmationValid,
  validateAccountDeletionInput,
} from './accountDeletionUtils.js'

const DELETED_ITEMS = [
  'All tasks and completion history',
  'All owned pets, XP balances, and evolution stages',
  'XP transaction and reward recovery history',
  'Daily streak records and pet unlock history',
  'Your user profile, preferences, and login account',
]

/**
 * Confirmation modal requiring re-authentication and exact phrase entry
 * before invoking backend-enforced permanent account deletion.
 */
export function DeleteAccountModal({ isOpen, onClose }) {
  const navigate = useNavigate()
  const { user, isConfigured, signOut } = useAuth()
  const { notifySuccess, notifyError } = useNotifications()

  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  const canSubmit =
    !isDeleting &&
    isDeletionConfirmationValid(confirmation) &&
    (!isConfigured || Boolean(password.trim()))

  const handleClose = () => {
    if (isDeleting) return
    setPassword('')
    setConfirmation('')
    setErrorMessage('')
    onClose()
  }

  const handleDelete = async (event) => {
    event.preventDefault()
    if (isDeleting) return

    const validation = validateAccountDeletionInput({
      confirmation,
      password,
      requiresPassword: isConfigured,
    })

    if (!validation.valid) {
      setErrorMessage(validation.error)
      return
    }

    setErrorMessage('')
    setIsDeleting(true)

    try {
      if (isConfigured) {
        const result = await supabaseDataService.deleteOwnAccount({
          confirmation: confirmation.trim(),
          email: user?.email,
          password,
        })

        if (!result.deleted || result.error) {
          const msg =
            result.error || 'Unable to delete your account right now. Please try again.'
          setErrorMessage(msg)
          notifyError(msg, { dedupeKey: 'delete-account-error' })
          return
        }
      }

      clearUserLocalCaches()
      await signOut()
      notifySuccess('Your TASKBOUND account and all associated data have been permanently deleted.')
      navigate(ROUTES.SIGNUP, {
        replace: true,
        state: { accountDeleted: true },
      })
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Permanently Delete Account"
      description="This action cannot be undone and cannot be recovered."
      footer={
        <>
          <SecondaryButton size="sm" onClick={handleClose} disabled={isDeleting}>
            Cancel
          </SecondaryButton>
          <PrimaryButton
            size="sm"
            type="submit"
            form="delete-account-form"
            leftIcon={Trash2}
            disabled={!canSubmit}
            isLoading={isDeleting}
            className="bg-error text-white hover:bg-error/90 focus-visible:ring-error/50"
          >
            {isDeleting ? 'Deleting Account...' : 'Permanently Delete Account'}
          </PrimaryButton>
        </>
      }
    >
      <form id="delete-account-form" onSubmit={handleDelete} className="space-y-4">
        <div className="rounded-lg border border-error/30 bg-error/10 p-3.5 text-xs text-text-secondary">
          <div className="mb-2 flex items-center gap-2 font-semibold text-error">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>The following data will be permanently erased:</span>
          </div>
          <ul className="list-disc space-y-1 pl-5">
            {DELETED_ITEMS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        {isConfigured && (
          <InputField
            type="password"
            label="Current password"
            placeholder="Enter your password to verify identity"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              if (errorMessage) setErrorMessage('')
            }}
            disabled={isDeleting}
            autoComplete="current-password"
          />
        )}

        <InputField
          type="text"
          label={`Type ${CONFIRMATION_PHRASE} to confirm`}
          placeholder={CONFIRMATION_PHRASE}
          value={confirmation}
          onChange={(e) => {
            setConfirmation(e.target.value)
            if (errorMessage) setErrorMessage('')
          }}
          disabled={isDeleting}
          autoComplete="off"
        />

        {errorMessage && (
          <p role="alert" className="text-xs font-medium text-error">
            {errorMessage}
          </p>
        )}
      </form>
    </Modal>
  )
}
