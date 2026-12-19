import { useCallback, useEffect, useRef, useState } from 'react'
import { Heart, Sparkles } from 'lucide-react'
import { useResponsiveExperience } from '../../../hooks/useResponsiveExperience.js'
import { cn } from '../../../utils/cn.js'
import { Dragon3DModel } from './Dragon3DModel.jsx'
import './dragonCompanion.css'

const SPEECH_MESSAGES = [
  'Hello!',
  "Let's do this!",
  'Ready for an adventure?',
  'Keep going!',
  'Want a bite of my donut?',
  'You got this, hero!',
]

const DRAGON_SIZE = 76
const VIEWPORT_PADDING = 20
const CARD_HALF_WIDTH = 285
const STATIONARY_DELAY_MS = 1250
const MOVE_THRESHOLD_PX = 12
const NEARBY_RADIUS_PX = 210

function clampPosition(x, y, vw, vh) {
  const minX = VIEWPORT_PADDING
  const maxX = Math.max(minX, vw - DRAGON_SIZE - VIEWPORT_PADDING)
  const minY = VIEWPORT_PADDING
  const maxY = Math.max(minY, vh - DRAGON_SIZE - VIEWPORT_PADDING)
  return {
    x: Math.min(Math.max(x, minX), maxX),
    y: Math.min(Math.max(y, minY), maxY),
  }
}

/**
 * Keeps Lumi outside the central authentication card so it never covers inputs or buttons.
 */
function avoidCenterCard(x, y, vw, vh) {
  const clamped = clampPosition(x, y, vw, vh)
  if (vw < 720) {
    // On mobile/tablet, anchor safely in the bottom corners
    const bottomY = Math.max(VIEWPORT_PADDING, vh - DRAGON_SIZE - 16)
    const sideX = clamped.x < vw / 2 ? 14 : Math.max(14, vw - DRAGON_SIZE - 14)
    return { x: sideX, y: bottomY }
  }

  const centerX = vw / 2
  const cardLeft = centerX - CARD_HALF_WIDTH - DRAGON_SIZE - 14
  const cardRight = centerX + CARD_HALF_WIDTH + 14
  const cardTop = vh * 0.28

  if (clamped.y > cardTop && clamped.x > cardLeft && clamped.x < cardRight) {
    const distToLeft = Math.abs(clamped.x - cardLeft)
    const distToRight = Math.abs(cardRight - clamped.x)
    const safeX = distToLeft <= distToRight ? cardLeft : cardRight
    return clampPosition(safeX, clamped.y, vw, vh)
  }

  return clamped
}

function pickRoamWaypoint(vw, vh, currentX) {
  if (vw < 720) {
    const bottomY = Math.max(VIEWPORT_PADDING, vh - DRAGON_SIZE - 16)
    const goLeft = currentX > vw / 2
    return {
      x: goLeft ? 16 : Math.max(16, vw - DRAGON_SIZE - 16),
      y: bottomY,
    }
  }

  const centerX = vw / 2
  const leftMax = Math.max(VIEWPORT_PADDING, centerX - CARD_HALF_WIDTH - DRAGON_SIZE - 24)
  const rightMin = Math.min(vw - DRAGON_SIZE - VIEWPORT_PADDING, centerX + CARD_HALF_WIDTH + 24)
  const rightMax = Math.max(rightMin, vw - DRAGON_SIZE - VIEWPORT_PADDING)

  const chooseLeft = Math.random() < 0.5
  const x = chooseLeft
    ? VIEWPORT_PADDING + Math.random() * Math.max(0, leftMax - VIEWPORT_PADDING)
    : rightMin + Math.random() * Math.max(0, rightMax - rightMin)

  const minY = Math.max(vh * 0.58, VIEWPORT_PADDING)
  const maxY = Math.max(minY, vh - DRAGON_SIZE - 22)
  const y = minY + Math.random() * Math.max(0, maxY - minY)

  return clampPosition(x, y, vw, vh)
}

/**
 * Interactive baby dragon mascot ("Lumi") for TASKBOUND Login and Sign Up pages.
 */
export function DragonCompanion() {
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  )

  const [position, setPosition] = useState(() => {
    if (typeof window === 'undefined') return { x: 24, y: 24 }
    return {
      x: Math.max(16, window.innerWidth - DRAGON_SIZE - 28),
      y: Math.max(16, window.innerHeight - DRAGON_SIZE - 24),
    }
  })

  const [facingRight, setFacingRight] = useState(false)
  const [isCurious, setIsCurious] = useState(false)
  const [isBlinking, setIsBlinking] = useState(false)
  const [isHopping, setIsHopping] = useState(false)
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 })
  const [speechText, setSpeechText] = useState('')

  const posRef = useRef(position)
  const reducedMotionRef = useRef(reducedMotion)

  useEffect(() => {
    posRef.current = position
  }, [position])

  useEffect(() => {
    reducedMotionRef.current = reducedMotion
  }, [reducedMotion])

  const speechTimerRef = useRef(null)
  const hopTimerRef = useRef(null)
  const longPressTimerRef = useRef(null)

  const showSpeech = useCallback((forced = false) => {
    if (!forced && Math.random() > 0.65) return
    const nextMsg =
      SPEECH_MESSAGES[Math.floor(Math.random() * SPEECH_MESSAGES.length)]
    setSpeechText(nextMsg)
    if (speechTimerRef.current) clearTimeout(speechTimerRef.current)
    speechTimerRef.current = setTimeout(() => {
      setSpeechText('')
    }, 2400)
  }, [])

  const triggerCuteReaction = useCallback(() => {
    setIsHopping(true)
    if (hopTimerRef.current) clearTimeout(hopTimerRef.current)
    hopTimerRef.current = setTimeout(() => {
      setIsHopping(false)
    }, 580)
    showSpeech(true)
  }, [showSpeech])

  // Watch prefers-reduced-motion and viewport resizes
  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handleMediaChange = (event) => setReducedMotion(event.matches)
    mediaQuery.addEventListener('change', handleMediaChange)

    const handleResize = () => {
      setPosition((prev) =>
        avoidCenterCard(prev.x, prev.y, window.innerWidth, window.innerHeight),
      )
    }
    window.addEventListener('resize', handleResize)

    return () => {
      mediaQuery.removeEventListener('change', handleMediaChange)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  // Periodic natural blinking
  useEffect(() => {
    if (reducedMotion) return undefined
    let blinkOffTimer = null
    const blinkInterval = setInterval(() => {
      setIsBlinking(true)
      blinkOffTimer = setTimeout(() => setIsBlinking(false), 160)
    }, 3800)

    return () => {
      clearInterval(blinkInterval)
      if (blinkOffTimer) clearTimeout(blinkOffTimer)
    }
  }, [reducedMotion])

  // Idle roaming loop
  useEffect(() => {
    if (reducedMotion || isCurious) return undefined

    const roamInterval = setInterval(() => {
      const next = pickRoamWaypoint(
        window.innerWidth,
        window.innerHeight,
        posRef.current.x,
      )
      setFacingRight(next.x >= posRef.current.x)
      setPosition(next)
      setEyeOffset({ x: 0, y: 0 })
    }, 4800)

    return () => clearInterval(roamInterval)
  }, [reducedMotion, isCurious])

  // Stationary mouse detection (1.25s) & nearby eye tracking
  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    let anchor = { x: 0, y: 0 }
    let stationaryTimer = null

    const updateEyeLookAt = (clientX, clientY) => {
      const dragonCenterX = posRef.current.x + DRAGON_SIZE / 2
      const dragonCenterY = posRef.current.y + DRAGON_SIZE / 2
      const dx = clientX - dragonCenterX
      const dy = clientY - dragonCenterY
      const dist = Math.hypot(dx, dy)

      if (dist > 1) {
        const clampedX = Math.max(-2.6, Math.min(2.6, (dx / dist) * 2.6))
        const clampedY = Math.max(-2.2, Math.min(2.2, (dy / dist) * 2.2))
        setFacingRight(dx >= 0)
        setEyeOffset({ x: clampedX, y: clampedY })
      }
    }

    const handlePointerMove = (event) => {
      if (event.pointerType && event.pointerType !== 'mouse') return

      const { clientX, clientY } = event
      const dragonCenterX = posRef.current.x + DRAGON_SIZE / 2
      const dragonCenterY = posRef.current.y + DRAGON_SIZE / 2
      const distToLumi = Math.hypot(clientX - dragonCenterX, clientY - dragonCenterY)

      if (distToLumi <= NEARBY_RADIUS_PX) {
        updateEyeLookAt(clientX, clientY)
      }

      const movedDist = Math.hypot(clientX - anchor.x, clientY - anchor.y)
      if (movedDist > MOVE_THRESHOLD_PX) {
        anchor = { x: clientX, y: clientY }
        setIsCurious(false)

        if (stationaryTimer) clearTimeout(stationaryTimer)
        if (!reducedMotionRef.current) {
          stationaryTimer = setTimeout(() => {
            const curX = posRef.current.x + DRAGON_SIZE / 2
            const curY = posRef.current.y + DRAGON_SIZE / 2
            const dx = curX - clientX
            const dy = curY - clientY
            const dist = Math.max(Math.hypot(dx, dy), 1)
            const stopDist = 92

            const targetCenterX = clientX + (dx / dist) * stopDist
            const targetCenterY = clientY + (dy / dist) * stopDist

            const safePos = avoidCenterCard(
              targetCenterX - DRAGON_SIZE / 2,
              targetCenterY - DRAGON_SIZE / 2,
              window.innerWidth,
              window.innerHeight,
            )

            setIsCurious(true)
            setPosition(safePos)
            setFacingRight(clientX >= safePos.x + DRAGON_SIZE / 2)
            updateEyeLookAt(clientX, clientY)
          }, STATIONARY_DELAY_MS)
        }
      }
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      if (stationaryTimer) clearTimeout(stationaryTimer)
    }
  }, [])

  // Cleanup reaction timers on unmount
  useEffect(() => {
    return () => {
      if (speechTimerRef.current) clearTimeout(speechTimerRef.current)
      if (hopTimerRef.current) clearTimeout(hopTimerRef.current)
      if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current)
    }
  }, [])

  const handleTouchStart = () => {
    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current)
    longPressTimerRef.current = setTimeout(() => {
      setIsCurious(true)
      triggerCuteReaction()
    }, 550)
  }

  const handleTouchEnd = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current)
      longPressTimerRef.current = null
    }
  }

  const { isDesktop, height } = useResponsiveExperience()
  const shouldRenderCompanion = isDesktop && height >= 640

  if (!shouldRenderCompanion) {
    return null
  }

  return (
    <div
      className="pointer-events-none fixed left-0 top-0 z-30"
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        transition: reducedMotion
          ? 'none'
          : 'transform 2.2s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* Occasional tiny speech bubble */}
      {speechText && (
        <div
          role="status"
          className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-xl border border-rose-400/45 bg-[#20111c]/95 px-2.5 py-1 text-[11px] font-medium text-rose-100 shadow-lg backdrop-blur-sm"
        >
          {speechText}
        </div>
      )}

      {/* Curious sparkle / heart effect */}
      {isCurious && !reducedMotion && (
        <div
          aria-hidden="true"
          className="lumi-sparkle pointer-events-none absolute -right-1 -top-3 flex items-center gap-0.5 text-rose-300"
        >
          <Heart className="h-3 w-3 fill-rose-400/90 text-rose-300" />
          <Sparkles className="h-2.5 w-2.5 text-pink-200" />
        </div>
      )}

      <button
        type="button"
        onClick={triggerCuteReaction}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        aria-label="Lumi the 3D baby dragon companion. Click for a cute reaction."
        className={cn(
          'pointer-events-auto relative flex h-[74px] w-[74px] cursor-pointer items-center justify-center rounded-full sm:h-[86px] sm:w-[86px]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/70',
          isHopping && 'lumi-hop',
        )}
      >
        <Dragon3DModel
          facingRight={facingRight}
          isCurious={isCurious}
          isBlinking={isBlinking}
          isHopping={isHopping}
          eyeOffset={eyeOffset}
          reducedMotion={reducedMotion}
          size={86}
        />
      </button>
    </div>
  )
}
