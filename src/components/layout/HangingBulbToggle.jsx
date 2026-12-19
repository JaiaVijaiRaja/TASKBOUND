import { useEffect, useId, useRef, useState } from 'react'
import { THEMES } from '../../features/settings/settingsConstants.js'
import { useTheme } from '../../hooks/useTheme.js'
import { cn } from '../../utils/cn.js'

/**
 * Interactive hanging light bulb theme toggle integrated into the sidebar header.
 * Light mode = warm illuminated bulb ON; Dark mode = muted grey bulb OFF.
 */
export function HangingBulbToggle() {
  const {
    resolvedTheme,
    isTransitioning,
    triggerBulbTransition,
  } = useTheme()
  const isLight = resolvedTheme === THEMES.LIGHT
  const [isSwinging, setIsSwinging] = useState(false)
  const buttonRef = useRef(null)
  const swingTimerRef = useRef(null)
  const rawId = useId().replace(/:/g, '')
  const bulbOnId = `taskbound-bulb-on-${rawId}`
  const bulbOffId = `taskbound-bulb-off-${rawId}`

  useEffect(() => {
    return () => {
      if (swingTimerRef.current) {
        window.clearTimeout(swingTimerRef.current)
      }
    }
  }, [])

  const handleToggle = () => {
    if (isTransitioning) return
    setIsSwinging(true)

    const rect = buttonRef.current?.getBoundingClientRect()
    const origin = rect
      ? {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height * 0.72,
        }
      : undefined

    triggerBulbTransition(origin)
    if (swingTimerRef.current) {
      window.clearTimeout(swingTimerRef.current)
    }
    swingTimerRef.current = window.setTimeout(() => setIsSwinging(false), 650)
  }

  const label = isLight ? 'Switch to Dark mode' : 'Switch to Light mode'

  return (
    <div className="relative flex items-start justify-center self-start">
      {/* Soft surrounding illumination aura when bulb is ON */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -top-2 left-1/2 h-24 w-24 -translate-x-1/2 rounded-full blur-xl transition-opacity duration-500 ease-out motion-reduce:transition-none',
          'bg-radial from-amber-300/35 via-yellow-200/12 to-transparent',
          isLight ? 'opacity-100' : 'opacity-0',
        )}
      />

      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        disabled={isTransitioning}
        aria-label={label}
        aria-pressed={isLight}
        title={label}
        className={cn(
          'bulb-idle-sway group relative flex flex-col items-center origin-top px-1.5 pb-1',
          'cursor-pointer rounded-b-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft disabled:cursor-wait',
          isSwinging && 'bulb-toggle-swing',
        )}
      >
        {/* Top wire mount */}
        <span
          aria-hidden="true"
          className="h-1 w-2 rounded-b-sm bg-border-strong transition-colors duration-300"
        />

        {/* Thin hanging cord */}
        <span
          aria-hidden="true"
          className={cn(
            'h-3.5 w-[1.5px] transition-colors duration-300',
            isLight ? 'bg-amber-700/60' : 'bg-border-strong',
          )}
        />

        {/* Radial glow directly around the bulb */}
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute top-4 left-1/2 h-11 w-11 -translate-x-1/2 rounded-full blur-md transition-opacity duration-400 ease-out motion-reduce:transition-none',
            'bg-radial from-yellow-300/70 via-amber-400/25 to-transparent',
            isLight ? 'opacity-100' : 'opacity-0',
          )}
        />

        {/* Light bulb SVG */}
        <svg
          viewBox="0 0 28 34"
          className="relative h-7 w-6 transition-transform duration-200 ease-out group-hover:scale-105"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={bulbOnId} cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="55%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#F59E0B" />
            </radialGradient>
            <linearGradient id={bulbOffId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#64748B" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#334155" stopOpacity="0.7" />
            </linearGradient>
          </defs>

          {/* Metal screw socket */}
          <rect
            x="10"
            y="1"
            width="8"
            height="4"
            rx="1.2"
            fill={isLight ? '#78716C' : '#475569'}
            className="transition-colors duration-300"
          />
          <rect
            x="9"
            y="4.5"
            width="10"
            height="3.5"
            rx="1"
            fill={isLight ? '#57534E' : '#334155'}
            className="transition-colors duration-300"
          />

          {/* Glass bulb envelope */}
          <path
            d="M9.5 8 C6.2 10.2, 4.5 13.5, 4.5 17.2 C4.5 22.8, 8.7 27.2, 14 27.2 C19.3 27.2, 23.5 22.8, 23.5 17.2 C23.5 13.5, 21.8 10.2, 18.5 8 Z"
            fill={isLight ? `url(#${bulbOnId})` : `url(#${bulbOffId})`}
            stroke={isLight ? '#D97706' : '#475569'}
            strokeWidth="1.4"
            className="transition-all duration-350 ease-out"
          />

          {/* Inner filament */}
          <path
            d="M11.5 10.5 L12 16.5 Q14 14.8 16 16.5 L16.5 10.5"
            fill="none"
            stroke={isLight ? '#B45309' : '#64748B'}
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-colors duration-300"
          />

          {/* Subtle glass specular highlight */}
          <path
            d="M8.5 13.5 C7.5 15.2, 7.3 17.4, 8 19.3"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={isLight ? '0.65' : '0.22'}
            strokeWidth="1.3"
            strokeLinecap="round"
            className="transition-opacity duration-300"
          />
        </svg>
      </button>
    </div>
  )
}
