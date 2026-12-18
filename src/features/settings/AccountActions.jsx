import { LogOut, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'
import { ROUTES } from '../../constants/app.js'
import { useAuth } from '../../hooks/useAuth.js'

/**
 * Account summary and sign-out action.
 */
export function AccountActions({ profile }) {
  const navigate = useNavigate()
  const { signOut, isConfigured } = useAuth()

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
      </div>
    </div>
  )
}
