import { useId, useState } from 'react'
import { Check, Eye, EyeOff, Loader2, Lock } from 'lucide-react'
import { cn } from '../../utils/cn.js'

/**
 * Mobile-only ivory/gold input field for Project Phoenix authentication screens.
 */
export function MobileAuthInput({
  label,
  leftIcon: LeftIcon,
  rightElement,
  labelAction,
  error,
  className,
  ...props
}) {
  const inputId = useId()
  const errorId = useId()

  return (
    <div className="w-full min-w-0 space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold text-[#2A2319]"
          >
            {label}
          </label>
        )}
        {labelAction}
      </div>

      <div className="relative flex items-center">
        {LeftIcon && (
          <span
            className="pointer-events-none absolute left-3.5 text-[#786B55]"
            aria-hidden="true"
          >
            <LeftIcon className="h-4 w-4" />
          </span>
        )}

        <input
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            'min-h-11 w-full min-w-0 rounded-full border bg-[#F2E6CC] px-4 py-2.5 text-base text-[#1A1611] placeholder:text-[#7D705A] transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-[#B68D40]/45',
            error
              ? 'border-[#B91C1C] focus:border-[#B91C1C]'
              : 'border-[#D6C296] focus:border-[#B68D40]',
            LeftIcon && 'pl-10',
            rightElement && 'pr-11',
            className,
          )}
          {...props}
        />

        {rightElement && (
          <div className="absolute right-2 flex items-center">{rightElement}</div>
        )}
      </div>

      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-[#B91C1C]">
          {error}
        </p>
      )}
    </div>
  )
}

/**
 * Mobile-only ivory/gold password field with 44px accessible visibility toggle.
 */
export function MobileAuthPasswordInput({
  label = 'Password',
  placeholder = 'Enter your password',
  autoComplete = 'current-password',
  labelAction,
  ...props
}) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <MobileAuthInput
      type={isVisible ? 'text' : 'password'}
      label={label}
      placeholder={placeholder}
      autoComplete={autoComplete}
      leftIcon={Lock}
      labelAction={labelAction}
      rightElement={
        <button
          type="button"
          onClick={() => setIsVisible((prev) => !prev)}
          aria-label={
            isVisible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`
          }
          aria-pressed={isVisible}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#5E523F] transition-colors hover:bg-[#E7D7B4] hover:text-[#1A1611] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68D40]"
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

/**
 * Mobile-only black-and-gold primary submit button.
 */
export function MobileAuthButton({ loading = false, disabled = false, children, className, ...props }) {
  return (
    <button
      type="submit"
      disabled={disabled || loading}
      aria-busy={loading}
      className={cn(
        'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#C9A86A]/55 bg-[#12100E] px-5 py-3 text-sm font-semibold text-[#FAF0D7] shadow-[0_8px_20px_rgba(18,16,14,0.28)] transition-colors',
        'hover:bg-[#1E1A16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68D40] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF0D7]',
        'disabled:cursor-not-allowed disabled:opacity-60',
        className,
      )}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin text-[#D4AF5F]" aria-hidden="true" />}
      {children}
    </button>
  )
}

/**
 * Mobile-only ivory/gold checkbox for Remember me & Terms consent.
 */
export function MobileAuthCheckbox({ label, checked, onChange }) {
  return (
    <label className="inline-flex min-h-10 cursor-pointer items-center gap-2.5 select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          'flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors',
          checked
            ? 'border-[#12100E] bg-[#12100E] text-[#FAF0D7]'
            : 'border-[#B59E72] bg-[#F2E6CC] text-transparent',
        )}
      >
        <Check className="h-3 w-3 stroke-[3]" />
      </span>
      <span className="text-xs font-medium text-[#3D3324]">{label}</span>
    </label>
  )
}
