import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { InputField } from '../../components/ui/InputField.jsx'

/**
 * Password input field with accessible show/hide visibility toggle.
 */
export function PasswordInput({
  label = 'Password',
  placeholder = 'Enter your password',
  autoComplete = 'current-password',
  ...props
}) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <InputField
      type={isVisible ? 'text' : 'password'}
      label={label}
      placeholder={placeholder}
      autoComplete={autoComplete}
      leftIcon={Lock}
      rightElement={
        <button
          type="button"
          onClick={() => setIsVisible((prev) => !prev)}
          aria-label={isVisible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={isVisible}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-text-muted transition-colors duration-150 hover:bg-bg-elevated hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft"
        >
          {isVisible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      }
      {...props}
    />
  )
}
