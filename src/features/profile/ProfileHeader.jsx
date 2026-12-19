import { Pencil, Settings } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'
import { ROUTES } from '../../constants/app.js'
import { ProfileAvatar } from './ProfileAvatar.jsx'

function formatJoinedDate(iso) {
  if (!iso) return 'Unavailable'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Unavailable'
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(date)
}

/**
 * Top profile summary banner with avatar, identity, and Edit Profile / Settings actions.
 */
export function ProfileHeader({ profile, isEditing, onEdit }) {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-border-subtle bg-bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        <ProfileAvatar avatarId={profile.avatarId} size="lg" />
        <div className="min-w-0 space-y-1">
          <h2 className="truncate text-xl font-semibold text-text-primary">
            {profile.displayName}
          </h2>
          <p className="truncate text-xs text-text-secondary">{profile.email}</p>
          <p className="text-xs text-text-muted">
            Member since {formatJoinedDate(profile.createdAt)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {!isEditing && (
          <PrimaryButton size="sm" leftIcon={Pencil} onClick={onEdit}>
            Edit Profile
          </PrimaryButton>
        )}
        <SecondaryButton
          size="sm"
          leftIcon={Settings}
          onClick={() => navigate(ROUTES.SETTINGS)}
        >
          Settings
        </SecondaryButton>
      </div>
    </div>
  )
}
