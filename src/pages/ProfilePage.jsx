import { useMemo, useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { EditProfileForm } from '../features/profile/EditProfileForm.jsx'
import { ProfileHeader } from '../features/profile/ProfileHeader.jsx'
import { ProfileInformation } from '../features/profile/ProfileInformation.jsx'
import { ProfileStatistics } from '../features/profile/ProfileStatistics.jsx'
import { computeProfileStats } from '../features/profile/profileService.js'
import { useApp } from '../hooks/useApp.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

/**
 * User Profile page displaying identity, editable profile form, and productivity journey stats.
 */
export function ProfilePage() {
  useDocumentTitle('Profile')
  const {
    profile,
    profileError,
    updateProfile,
    activePet,
    tasks,
    ownedPets,
    streakState,
    effectiveCurrentStreak,
  } = useApp()

  const [isEditing, setIsEditing] = useState(false)

  const stats = useMemo(
    () =>
      computeProfileStats({
        tasks,
        ownedPets,
        streakState,
        effectiveCurrentStreak,
      }),
    [tasks, ownedPets, streakState, effectiveCurrentStreak],
  )

  const handleSave = (updates) => {
    const result = updateProfile(updates)
    if (!result.error) {
      setIsEditing(false)
    }
  }

  return (
    <div className="space-y-6">
      {profileError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-xs text-error"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{profileError}</span>
        </div>
      )}

      <ProfileHeader
        profile={profile}
        isEditing={isEditing}
        onEdit={() => setIsEditing(true)}
      />

      {isEditing && (
        <EditProfileForm
          profile={profile}
          onSave={handleSave}
          onCancel={() => setIsEditing(false)}
        />
      )}

      <ProfileInformation profile={profile} activePet={activePet} />

      <ProfileStatistics stats={stats} />
    </div>
  )
}
