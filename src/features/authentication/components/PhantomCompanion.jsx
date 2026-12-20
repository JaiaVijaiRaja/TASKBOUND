import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { EyeOff, Pause, Play } from 'lucide-react'
import { useResponsiveExperience } from '../../../hooks/useResponsiveExperience.js'
import { cn } from '../../../utils/cn.js'
import './phantomCompanion.css'
import {
  computePhantomSize,
  getBubblePlacement,
  getPhantomSafeWaypoints,
  isPhantomSpaceSafe,
  pickNextPhantomMessage,
  pickNextWaypoint,
} from './phantomUtils.js'

/**
 * Original 2.5D SVG ghost mascot ("Phantom") for mobile-only Sign-In and Sign-Up.
 * Purely decorative, zero backend/XP/pet ties, respects prefers-reduced-motion,
 * pauses when tab is hidden, and hides when inputs are focused or space is tight.
 */
export function PhantomCompanion() {
  const { isMobile, width, height } = useResponsiveExperience()
  const rawId = useId().replace(/:/g, '')
  const bodyGradId = `phantom-body-${rawId}`
  const glowGradId = `phantom-glow-${rawId}`

  const [isHidden, setIsHidden] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isDocumentHidden, setIsDocumentHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  )
  const [isInputFocused, setIsInputFocused] = useState(false)
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false)
  const [isBlinking, setIsBlinking] = useState(false)
  const [isHappy, setIsHappy] = useState(false)
  const [isBouncing, setIsBouncing] = useState(false)
  const [speechText, setSpeechText] = useState('')
  const lastMessageRef = useRef('')

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  )

  const size = computePhantomSize(width, height)
  const waypoints = useMemo(
    () => getPhantomSafeWaypoints({ viewportWidth: width, viewportHeight: height, size }),
    [width, height, size],
  )
  const [waypoint, setWaypoint] = useState(() => waypoints[0])

  const activeWaypoint = useMemo(() => {
    const match = waypoints.find((wp) => wp.zone === waypoint?.zone)
    return match ?? waypoints[0]
  }, [waypoints, waypoint])

  const timersRef = useRef([])
  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id)
    }
    timersRef.current = []
  }, [])

  useEffect(() => clearAllTimers, [clearAllTimers])

  // Track reduced-motion changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event) => setReducedMotion(event.matches)
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [])

  // Pause non-essential timers/animations when document is hidden
  useEffect(() => {
    if (typeof document === 'undefined') return undefined
    const onVisibility = () => setIsDocumentHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  // Hide when an auth input is focused or mobile virtual keyboard shrinks viewport
  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return undefined
    const isFormInput = (el) =>
      el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT')

    const onFocusIn = (event) => {
      if (isFormInput(event.target)) setIsInputFocused(true)
    }
    const onFocusOut = () => {
      const id = window.setTimeout(() => {
        if (!isFormInput(document.activeElement)) {
          setIsInputFocused(false)
        }
      }, 120)
      timersRef.current.push(id)
    }

    const vv = window.visualViewport
    const onViewportResize = () => {
      if (!vv) return
      setIsKeyboardOpen(window.innerHeight - vv.height > 120)
    }

    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)
    vv?.addEventListener('resize', onViewportResize)

    return () => {
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
      vv?.removeEventListener('resize', onViewportResize)
    }
  }, [])

  const isSpaceSafe = isPhantomSpaceSafe({
    viewportWidth: width,
    viewportHeight: height,
    isKeyboardOpen,
    isInputFocused,
  })
  const shouldRender = isMobile && !isHidden && isSpaceSafe
  const animationsPaused = isPaused || isDocumentHidden || reducedMotion

  // Gentle occasional blinking
  useEffect(() => {
    if (!shouldRender || animationsPaused) return undefined
    const interval = window.setInterval(() => {
      setIsBlinking(true)
      const off = window.setTimeout(() => setIsBlinking(false), 160)
      timersRef.current.push(off)
    }, 4400)
    return () => window.clearInterval(interval)
  }, [shouldRender, animationsPaused])

  // Controlled random roaming across safe outer corners
  useEffect(() => {
    if (!shouldRender || animationsPaused) return undefined
    const interval = window.setInterval(() => {
      setWaypoint((prev) => pickNextWaypoint(waypoints, prev?.zone))
    }, 7500)
    return () => window.clearInterval(interval)
  }, [shouldRender, animationsPaused, waypoints])

  // Occasional non-repeating speech bubble
  useEffect(() => {
    if (!shouldRender || animationsPaused) return undefined
    const interval = window.setInterval(() => {
      const nextMsg = pickNextPhantomMessage(lastMessageRef.current)
      lastMessageRef.current = nextMsg
      setSpeechText(nextMsg)
      const hideId = window.setTimeout(() => setSpeechText(''), 3400)
      timersRef.current.push(hideId)
    }, 11000)
    return () => window.clearInterval(interval)
  }, [shouldRender, animationsPaused])

  const handleTap = () => {
    const nextMsg = pickNextPhantomMessage(lastMessageRef.current)
    lastMessageRef.current = nextMsg
    setSpeechText(nextMsg)
    setIsHappy(true)
    setIsBouncing(true)

    const bounceId = window.setTimeout(() => setIsBouncing(false), 540)
    const happyId = window.setTimeout(() => setIsHappy(false), 1500)
    const bubbleId = window.setTimeout(() => setSpeechText(''), 3200)
    timersRef.current.push(bounceId, happyId, bubbleId)
  }

  if (!shouldRender) return null

  const bubblePlacement = getBubblePlacement(activeWaypoint, width)

  return (
    <div
      data-testid="phantom-companion"
      className="pointer-events-none fixed left-0 top-0 z-20"
      style={{
        transform: `translate3d(${activeWaypoint.x}px, ${activeWaypoint.y}px, 0)`,
        transition: animationsPaused
          ? 'none'
          : 'transform 2.4s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div className="phantom-enter relative flex flex-col items-center">
        {/* Speech bubble */}
        {speechText && (
          <div
            role="status"
            aria-live="polite"
            className={cn(
              'phantom-bubble-in pointer-events-none absolute z-30 w-max max-w-[175px] rounded-xl border border-[#D4AF5F]/55 bg-[#191224]/95 px-2.5 py-1.5 text-[11px] font-medium leading-snug text-[#FAF0D7] shadow-lg backdrop-blur-sm',
              bubblePlacement.horizontalClass,
              bubblePlacement.verticalClass,
            )}
          >
            {speechText}
          </div>
        )}

        {/* Interactive 2.5D Ghost SVG Button */}
        <button
          type="button"
          onClick={handleTap}
          aria-label="Phantom decorative ghost companion. Tap for a friendly reaction."
          style={{ width: `${size}px`, height: `${size}px` }}
          className={cn(
            'phantom-float pointer-events-auto relative flex cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF5F]',
            animationsPaused && 'phantom-paused',
            isBouncing && 'phantom-tap-bounce',
          )}
        >
          <svg
            viewBox="0 0 80 84"
            fill="none"
            className="h-full w-full drop-shadow-[0_6px_12px_rgba(139,92,246,0.28)]"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id={bodyGradId} cx="38%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="55%" stopColor="#FAF5FF" />
                <stop offset="100%" stopColor="#DDD6FE" />
              </radialGradient>
              <radialGradient id={glowGradId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#D4AF5F" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Ambient aura */}
            <circle cx="40" cy="40" r="34" fill={`url(#${glowGradId})`} />

            {/* Soft ground shadow */}
            <ellipse
              cx="40"
              cy="77"
              rx="17"
              ry="3.5"
              fill="#000000"
              className={cn('phantom-shadow', animationsPaused && 'phantom-paused')}
            />

            {/* Flowing 2.5D ghost body */}
            <path
              d="M40 12C24.5 12 15 23.5 15 38.5V62.5C15 65.5 18.5 67.2 21 65.3C23.5 63.4 26.5 63.4 29 65.5C31.5 67.6 34.5 67.6 37 65.5C38.8 64 41.2 64 43 65.5C45.5 67.6 48.5 67.6 51 65.5C53.5 63.4 56.5 63.4 59 65.3C61.5 67.2 65 65.5 65 62.5V38.5C65 23.5 55.5 12 40 12Z"
              fill={`url(#${bodyGradId})`}
              stroke="#D4AF5F"
              strokeWidth="1.4"
              strokeOpacity="0.7"
            />

            {/* Restrained gold star accent */}
            <path
              d="M58 17L59.2 20L62.2 21.2L59.2 22.4L58 25.4L56.8 22.4L53.8 21.2L56.8 20L58 17Z"
              fill="#E8C97A"
            />

            {/* Cheek blush */}
            <ellipse cx="26" cy="43" rx="4.2" ry="2.4" fill="#F9A8D4" fillOpacity="0.55" />
            <ellipse cx="54" cy="43" rx="4.2" ry="2.4" fill="#F9A8D4" fillOpacity="0.55" />

            {/* Expressive eyes */}
            {isHappy ? (
              <>
                <path
                  d="M27 37.5Q31 33.5 35 37.5"
                  stroke="#1E1B4B"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M45 37.5Q49 33.5 53 37.5"
                  stroke="#1E1B4B"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </>
            ) : isBlinking ? (
              <>
                <line x1="27" y1="37" x2="35" y2="37" stroke="#1E1B4B" strokeWidth="2.3" strokeLinecap="round" />
                <line x1="45" y1="37" x2="53" y2="37" stroke="#1E1B4B" strokeWidth="2.3" strokeLinecap="round" />
              </>
            ) : (
              <>
                <ellipse cx="31" cy="36.5" rx="4.1" ry="4.8" fill="#1E1B4B" />
                <ellipse cx="49" cy="36.5" rx="4.1" ry="4.8" fill="#1E1B4B" />
                <circle cx="29.6" cy="34.8" r="1.4" fill="#FFFFFF" />
                <circle cx="47.6" cy="34.8" r="1.4" fill="#FFFFFF" />
              </>
            )}

            {/* Friendly little smile */}
            <path
              d="M36.5 44.5Q40 48 43.5 44.5"
              stroke="#312E81"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {/* Discreet accessibility controls (Pause / Hide) */}
        <div className="pointer-events-auto mt-0.5 flex items-center gap-1 opacity-70 transition-opacity hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-label={isPaused ? 'Resume Phantom animations' : 'Pause Phantom animations'}
            aria-pressed={isPaused}
            className="flex h-5 w-5 items-center justify-center rounded-full border border-[#D4AF5F]/35 bg-[#120E1A]/85 text-[#D4AF5F] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF5F]"
          >
            {isPaused ? (
              <Play className="h-2.5 w-2.5" aria-hidden="true" />
            ) : (
              <Pause className="h-2.5 w-2.5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setIsHidden(true)}
            aria-label="Hide Phantom companion"
            className="flex h-5 w-5 items-center justify-center rounded-full border border-[#D4AF5F]/35 bg-[#120E1A]/85 text-[#D4AF5F] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF5F]"
          >
            <EyeOff className="h-2.5 w-2.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
