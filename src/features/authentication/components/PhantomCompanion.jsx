import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { Eye, EyeOff, Pause, Play } from 'lucide-react'
import { useResponsiveExperience } from '../../../hooks/useResponsiveExperience.js'
import { cn } from '../../../utils/cn.js'
import './phantomCompanion.css'
import {
  clampPhantomPosition,
  computePhantomSize,
  computeRoamingPlan,
  getBubblePlacement,
  getNextCornerIndex,
  isPhantomSpaceSafe,
  pickNextPhantomMessage,
} from './phantomUtils.js'

const LONG_PRESS_MS = 550
const MENU_INACTIVITY_MS = 4500

function readVisualViewportSize(fallbackW, fallbackH) {
  if (typeof window === 'undefined') {
    return { width: fallbackW, height: fallbackH }
  }
  const vv = window.visualViewport
  return {
    width: Math.round(vv?.width ?? window.innerWidth ?? fallbackW),
    height: Math.round(vv?.height ?? window.innerHeight ?? fallbackH),
  }
}

function readBlockedRects() {
  if (typeof document === 'undefined') return []
  const nodes = document.querySelectorAll('[data-phantom-avoid]')
  const rects = []
  for (const node of nodes) {
    const r = node.getBoundingClientRect()
    if (r.width > 0 && r.height > 0) {
      rects.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom })
    }
  }
  return rects
}

/**
 * Original 2.5D SVG ghost mascot ("Phantom") for mobile-only Sign-In and Sign-Up.
 * Supports dynamic 4-corner portrait roaming, short-tap reactions, and
 * long-press (550ms) gesture controls (Pause/Resume & Hide/Restore).
 */
export function PhantomCompanion() {
  const { isMobile, width: ctxWidth, height: ctxHeight } = useResponsiveExperience()
  const rawId = useId().replace(/:/g, '')
  const bodyGradId = `phantom-body-${rawId}`
  const glowGradId = `phantom-glow-${rawId}`

  const [viewport, setViewport] = useState(() =>
    readVisualViewportSize(ctxWidth, ctxHeight),
  )
  const [blockedRects, setBlockedRects] = useState([])
  const [cornerIndex, setCornerIndex] = useState(0)
  const [roamDurationMs, setRoamDurationMs] = useState(2400)

  const [isHidden, setIsHidden] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isDocumentHidden, setIsDocumentHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  )
  const [isInputFocused, setIsInputFocused] = useState(false)
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false)
  const [isBlinking, setIsBlinking] = useState(false)
  const [expression, setExpression] = useState('normal') // 'normal' | 'happy' | 'surprised'
  const [isBouncing, setIsBouncing] = useState(false)
  const [speechText, setSpeechText] = useState('')

  const lastMessageRef = useRef('')
  const timersRef = useRef([])
  const longPressTimerRef = useRef(null)
  const inactivityTimerRef = useRef(null)
  const suppressNextTapRef = useRef(false)
  const rootRef = useRef(null)

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  )

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id)
    }
    timersRef.current = []
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current)
      longPressTimerRef.current = null
    }
    if (inactivityTimerRef.current) {
      window.clearTimeout(inactivityTimerRef.current)
      inactivityTimerRef.current = null
    }
  }, [])

  useEffect(() => clearAllTimers, [clearAllTimers])

  // Sync visualViewport, orientationchange, and form avoidance bounds
  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    let rafId = null
    const syncViewportAndLayout = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      rafId = window.requestAnimationFrame(() => {
        rafId = null
        const nextSize = readVisualViewportSize(ctxWidth, ctxHeight)
        setViewport(nextSize)
        setBlockedRects(readBlockedRects())
        if (window.visualViewport) {
          setIsKeyboardOpen(window.innerHeight - window.visualViewport.height > 120)
        }
      })
    }

    syncViewportAndLayout()
    const vv = window.visualViewport
    window.addEventListener('resize', syncViewportAndLayout, { passive: true })
    window.addEventListener('orientationchange', syncViewportAndLayout, { passive: true })
    vv?.addEventListener('resize', syncViewportAndLayout, { passive: true })

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', syncViewportAndLayout)
      window.removeEventListener('orientationchange', syncViewportAndLayout)
      vv?.removeEventListener('resize', syncViewportAndLayout)
    }
  }, [ctxWidth, ctxHeight])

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

  // Hide when an auth input is focused
  useEffect(() => {
    if (typeof document === 'undefined') return undefined
    const isFormInput = (el) =>
      el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT')

    const onFocusIn = (event) => {
      if (isFormInput(event.target)) {
        setIsInputFocused(true)
        setIsMenuOpen(false)
      }
    }
    const onFocusOut = () => {
      const id = window.setTimeout(() => {
        if (!isFormInput(document.activeElement)) {
          setIsInputFocused(false)
        }
      }, 120)
      timersRef.current.push(id)
    }

    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)
    return () => {
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
    }
  }, [])

  // Close floating gesture menu on outside tap or inactivity
  useEffect(() => {
    if (!isMenuOpen || typeof document === 'undefined') return undefined

    const handleOutside = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setIsMenuOpen(false)
      }
    }
    document.addEventListener('pointerdown', handleOutside)

    if (inactivityTimerRef.current) {
      window.clearTimeout(inactivityTimerRef.current)
    }
    inactivityTimerRef.current = window.setTimeout(() => {
      setIsMenuOpen(false)
    }, MENU_INACTIVITY_MS)

    return () => {
      document.removeEventListener('pointerdown', handleOutside)
      if (inactivityTimerRef.current) {
        window.clearTimeout(inactivityTimerRef.current)
        inactivityTimerRef.current = null
      }
    }
  }, [isMenuOpen])

  const size = computePhantomSize(viewport.width, viewport.height)
  const roamingPlan = useMemo(
    () =>
      computeRoamingPlan({
        availableWidth: viewport.width,
        availableHeight: viewport.height,
        size,
        blockedRects,
      }),
    [viewport.width, viewport.height, size, blockedRects],
  )

  const currentCorner = useMemo(() => {
    const corners = roamingPlan.safeCorners
    const raw = corners[cornerIndex % corners.length] ?? corners[0]
    return clampPhantomPosition(raw, {
      availableWidth: viewport.width,
      availableHeight: viewport.height,
      size,
    })
  }, [roamingPlan.safeCorners, cornerIndex, viewport.width, viewport.height, size])

  const isSpaceSafe = isPhantomSpaceSafe({
    viewportWidth: viewport.width,
    viewportHeight: viewport.height,
    isKeyboardOpen,
    isInputFocused,
  })
  const animationsPaused = isPaused || isDocumentHidden || reducedMotion

  // Gentle occasional blinking
  useEffect(() => {
    if (!isMobile || isHidden || !isSpaceSafe || animationsPaused) return undefined
    const interval = window.setInterval(() => {
      setIsBlinking(true)
      const off = window.setTimeout(() => setIsBlinking(false), 160)
      timersRef.current.push(off)
    }, 4400)
    return () => window.clearInterval(interval)
  }, [isMobile, isHidden, isSpaceSafe, animationsPaused])

  // Portrait 4-corner roaming (Top-left -> Top-right -> Bottom-right -> Bottom-left)
  useEffect(() => {
    if (!isMobile || isHidden || !isSpaceSafe || animationsPaused || isMenuOpen) {
      return undefined
    }
    const interval = window.setInterval(() => {
      setRoamDurationMs(2200 + Math.round(Math.random() * 600))
      setCornerIndex((prev) =>
        getNextCornerIndex(prev, roamingPlan.safeCorners.length),
      )
    }, 6200)
    return () => window.clearInterval(interval)
  }, [isMobile, isHidden, isSpaceSafe, animationsPaused, isMenuOpen, roamingPlan.safeCorners.length])

  // Occasional non-repeating speech bubble
  useEffect(() => {
    if (!isMobile || isHidden || !isSpaceSafe || animationsPaused) return undefined
    const interval = window.setInterval(() => {
      const nextMsg = pickNextPhantomMessage(lastMessageRef.current)
      lastMessageRef.current = nextMsg
      setSpeechText(nextMsg)
      const hideId = window.setTimeout(() => setSpeechText(''), 3400)
      timersRef.current.push(hideId)
    }, 11500)
    return () => window.clearInterval(interval)
  }, [isMobile, isHidden, isSpaceSafe, animationsPaused])

  const triggerShortTap = () => {
    if (isMenuOpen) {
      setIsMenuOpen(false)
      return
    }
    const nextMsg = pickNextPhantomMessage(lastMessageRef.current)
    lastMessageRef.current = nextMsg
    setSpeechText(nextMsg)
    setExpression(Math.random() < 0.25 ? 'surprised' : 'happy')
    setIsBouncing(true)

    const bounceId = window.setTimeout(() => setIsBouncing(false), 540)
    const exprId = window.setTimeout(() => setExpression('normal'), 1500)
    const bubbleId = window.setTimeout(() => setSpeechText(''), 3200)
    timersRef.current.push(bounceId, exprId, bubbleId)
  }

  const cancelLongPress = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current)
      longPressTimerRef.current = null
    }
  }

  const handlePointerDown = () => {
    cancelLongPress()
    suppressNextTapRef.current = false
    longPressTimerRef.current = window.setTimeout(() => {
      suppressNextTapRef.current = true
      setSpeechText('')
      setIsMenuOpen(true)
    }, LONG_PRESS_MS)
  }

  const handleClick = () => {
    if (suppressNextTapRef.current) {
      suppressNextTapRef.current = false
      return
    }
    triggerShortTap()
  }

  if (!isMobile) return null

  if (isHidden) {
    return (
      <button
        type="button"
        onClick={() => setIsHidden(false)}
        aria-label="Show Phantom companion"
        className="fixed left-3 top-3 z-20 inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[#D4AF5F]/35 bg-[#120E1A]/85 px-2.5 py-1 text-[11px] font-medium text-[#FAF0D7]/90 shadow-md backdrop-blur-sm transition-colors hover:border-[#D4AF5F]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF5F]"
      >
        <Eye className="h-3 w-3 text-[#D4AF5F]" aria-hidden="true" />
        <span>Show Phantom</span>
      </button>
    )
  }

  if (!isSpaceSafe) return null

  const bubblePlacement = getBubblePlacement(
    currentCorner,
    viewport.width,
    viewport.height,
    size,
  )

  return (
    <div
      ref={rootRef}
      data-testid="phantom-companion"
      data-corner={currentCorner.zone}
      className="pointer-events-none fixed left-0 top-0 z-20"
      style={{
        transform: `translate3d(${currentCorner.x}px, ${currentCorner.y}px, 0)`,
        transition: animationsPaused
          ? 'none'
          : `transform ${roamDurationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`,
      }}
    >
      <div className="phantom-enter relative flex flex-col items-center">
        {/* Speech bubble */}
        {speechText && !isMenuOpen && (
          <div
            role="status"
            aria-live="polite"
            className={cn(
              'phantom-bubble-in pointer-events-none absolute z-30 w-max max-w-[170px] rounded-xl border border-[#D4AF5F]/55 bg-[#191224]/95 px-2.5 py-1.5 text-[11px] font-medium leading-snug text-[#FAF0D7] shadow-lg backdrop-blur-sm',
              bubblePlacement.horizontalClass,
              bubblePlacement.verticalClass,
            )}
          >
            {speechText}
          </div>
        )}

        {/* Long-press floating gesture control panel */}
        {isMenuOpen && (
          <div
            role="menu"
            aria-label="Phantom controls"
            className={cn(
              'phantom-bubble-in pointer-events-auto absolute z-30 flex w-max flex-col gap-1 rounded-xl border border-[#D4AF5F]/55 bg-[#161020]/96 p-1.5 text-xs text-[#FAF0D7] shadow-xl backdrop-blur-md',
              bubblePlacement.horizontalClass,
              bubblePlacement.verticalClass,
            )}
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsPaused((prev) => !prev)
                setIsMenuOpen(false)
              }}
              className="flex min-h-9 items-center gap-2 rounded-lg px-2.5 py-1.5 text-left font-medium transition-colors hover:bg-[#D4AF5F]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF5F]"
            >
              {isPaused ? (
                <Play className="h-3.5 w-3.5 text-[#D4AF5F]" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5 text-[#D4AF5F]" aria-hidden="true" />
              )}
              <span>{isPaused ? 'Resume Phantom' : 'Pause Phantom'}</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsMenuOpen(false)
                setIsHidden(true)
              }}
              className="flex min-h-9 items-center gap-2 rounded-lg px-2.5 py-1.5 text-left font-medium transition-colors hover:bg-[#D4AF5F]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF5F]"
            >
              <EyeOff className="h-3.5 w-3.5 text-[#D4AF5F]" aria-hidden="true" />
              <span>Hide Phantom</span>
            </button>
          </div>
        )}

        {/* Interactive 2.5D Ghost SVG Button */}
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerUp={cancelLongPress}
          onPointerCancel={cancelLongPress}
          onPointerLeave={cancelLongPress}
          onClick={handleClick}
          onContextMenu={(event) => {
            event.preventDefault()
            setSpeechText('')
            setIsMenuOpen((prev) => !prev)
          }}
          aria-label="Phantom decorative ghost companion. Tap for a reaction, or long press for pause and hide options."
          aria-expanded={isMenuOpen}
          style={{ width: `${size}px`, height: `${size}px` }}
          className={cn(
            'phantom-float pointer-events-auto relative flex cursor-pointer select-none items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF5F]',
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

            <circle cx="40" cy="40" r="34" fill={`url(#${glowGradId})`} />

            <ellipse
              cx="40"
              cy="77"
              rx="17"
              ry="3.5"
              fill="#000000"
              className={cn('phantom-shadow', animationsPaused && 'phantom-paused')}
            />

            <path
              d="M40 12C24.5 12 15 23.5 15 38.5V62.5C15 65.5 18.5 67.2 21 65.3C23.5 63.4 26.5 63.4 29 65.5C31.5 67.6 34.5 67.6 37 65.5C38.8 64 41.2 64 43 65.5C45.5 67.6 48.5 67.6 51 65.5C53.5 63.4 56.5 63.4 59 65.3C61.5 67.2 65 65.5 65 62.5V38.5C65 23.5 55.5 12 40 12Z"
              fill={`url(#${bodyGradId})`}
              stroke="#D4AF5F"
              strokeWidth="1.4"
              strokeOpacity="0.7"
            />

            <path
              d="M58 17L59.2 20L62.2 21.2L59.2 22.4L58 25.4L56.8 22.4L53.8 21.2L56.8 20L58 17Z"
              fill="#E8C97A"
            />

            <ellipse cx="26" cy="43" rx="4.2" ry="2.4" fill="#F9A8D4" fillOpacity="0.55" />
            <ellipse cx="54" cy="43" rx="4.2" ry="2.4" fill="#F9A8D4" fillOpacity="0.55" />

            {expression === 'happy' ? (
              <>
                <path d="M27 37.5Q31 33.5 35 37.5" stroke="#1E1B4B" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M45 37.5Q49 33.5 53 37.5" stroke="#1E1B4B" strokeWidth="2.4" strokeLinecap="round" />
              </>
            ) : expression === 'surprised' ? (
              <>
                <circle cx="31" cy="36.5" r="4.6" fill="#1E1B4B" />
                <circle cx="49" cy="36.5" r="4.6" fill="#1E1B4B" />
                <circle cx="29.6" cy="34.6" r="1.7" fill="#FFFFFF" />
                <circle cx="47.6" cy="34.6" r="1.7" fill="#FFFFFF" />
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

            {expression === 'surprised' ? (
              <circle cx="40" cy="46" r="2.6" fill="#312E81" />
            ) : (
              <path
                d="M36.5 44.5Q40 48 43.5 44.5"
                stroke="#312E81"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>
      </div>
    </div>
  )
}
