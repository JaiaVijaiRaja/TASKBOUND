import { useState } from 'react'
import { LogOut, Trash2, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Modal } from '../../components/ui/Modal.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'
import { ROUTES } from '../../constants/app.js'
import { useAuth } from '../../hooks/useAuth.js'

/**
 * Account summary and sign-out / delete-account actions.
 */
export function AccountActions({ profile }) {
  const navigate = useNavigate()
  const { signOut, isConfigured } = useAuth()
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate(ROUTES.LOGIN)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 rounded-lg border border-border-subtle bg-bg-secondary/60 p-4 sm:flex-row sm:items-center">
        <div className="space-y-0.5">
          <p className="text-sm font-medium text-text-primary">
            {profile.displayName}
          </p>
          <p className="text-xs text-text-muted">{profile.email}</p>
        </div>

        <SecondaryButton
          size="sm"
          leftIcon={User}
          onClick={() => navigate(ROUTES.PROFILE)}
        >
          View Profile
        </SecondaryButton>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <SecondaryButton
          size="sm"
          leftIcon={LogOut}
          onClick={handleSignOut}
        >
          {isConfigured ? 'Sign Out' : 'Sign Out (Preview)'}
        </SecondaryButton>

        <SecondaryButton
          size="sm"
          leftIcon={Trash2}
          onClick={() => setIsDeleteModalOpen(true)}
          className="border-error/30 text-error hover:border-error/60 hover:bg-error/10"
        >
          Delete Account
        </SecondaryButton>
      </div>

      <p className="text-xs text-text-muted">
        Note: Real authentication, email updates, and account deletion will be
        enabled once Supabase integration is connected.
      </p>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Account Deletion Unavailable"
        description="Requires Supabase Authentication"
        footer={
          <PrimaryButton size="sm" onClick={() => setIsDeleteModalOpen(false)}>
            Understood
          </PrimaryButton>
        }
      >
        <p className="type-body">
          Account deletion is a placeholder in this local-preferences session
          and will be enabled when Supabase authentication is integrated.
        </p>
      </Modal>
    </div>
  )
}
