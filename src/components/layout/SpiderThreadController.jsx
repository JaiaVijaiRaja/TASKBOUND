import { useRef, useState } from 'react'
import { cn } from '../../utils/cn.js'

const PULL_TRIGGER_PX = 22
const MAX_PULL_PX = 46
const MIN_PULL_PX = -6
const DRAG_INTENT_PX = 6

/**
 * Interactive hanging silk-thread and spider handle controller for toggling the sidebar.
 * Supports click/tap, vertical pull-to-toggle drag (mouse & touch), hover sway, and keyboard use.
 */
export function SpiderThreadController({
  isCollapsed,
  onToggle,
  className,
  label,
}) {
  const [pullOffset, setPullOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [isBouncing, setIsBouncing] = useState(false)

  const dragStateRef = useRef({
    pointerId: null,
    startY: 0,
    hasDragged: false,
    pull: 0,
  })
  const suppressNextClickRef = useRef(false)

  const computedLabel =
    label ?? (isCollapsed ? 'Expand sidebar' : 'Collapse sidebar')
  const isPullReady = pullOffset >= PULL_TRIGGER_PX

  const triggerBounce = () => {
    setIsBouncing(true)
    window.setTimeout(() => setIsBouncing(false), 320)
  }

  const handlePointerDown = (event) => {
    if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') {
      return
    }
    dragStateRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      hasDragged: false,
      pull: 0,
    }
    setIsDragging(true)
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  const handlePointerMove = (event) => {
    const state = dragStateRef.current
    if (!isDragging || state.pointerId !== event.pointerId) return

    const rawDelta = event.clientY - state.startY
    const clamped = Math.max(MIN_PULL_PX, Math.min(MAX_PULL_PX, rawDelta))
    if (Math.abs(rawDelta) > DRAG_INTENT_PX) {
      state.hasDragged = true
    }
    state.pull = clamped
    setPullOffset(clamped)
  }

  const finishDrag = (event) => {
    const state = dragStateRef.current
    if (!isDragging || state.pointerId !== event.pointerId) return

    const didPullToggle = state.pull >= PULL_TRIGGER_PX
    const didDrag = state.hasDragged

    dragStateRef.current = {
      pointerId: null,
      startY: 0,
      hasDragged: false,
      pull: 0,
    }
    setIsDragging(false)
    setPullOffset(0)

    if (didDrag) {
      suppressNextClickRef.current = true
      if (didPullToggle) {
        triggerBounce()
        onToggle()
      }
    }
  }

  const handleClick = () => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false
      return
    }
    triggerBounce()
    onToggle()
  }

  const threadHeight = Math.max(56, 136 + pullOffset)

  return (
    <div
      className={cn(
        'pointer-events-none select-none flex flex-col items-center',
        className,
      )}
    >
      <div
        className={cn(
          'spider-thread-sway flex flex-col items-center origin-top',
          isDragging && 'spider-thread-paused',
          isHovered && !isDragging && 'spider-thread-hover',
        )}
      >
        {/* Anchor silk knot */}
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-accent-primary/70 ring-2 ring-accent-secondary/25"
        />

        {/* Delicate vertical silk thread */}
        <span
          aria-hidden="true"
          style={{
            height: `${threadHeight}px`,
            transition: isDragging
              ? 'none'
              : 'height 280ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
          className={cn(
            'w-[1.5px] bg-gradient-to-b from-accent-primary/65 via-accent-secondary/55 to-accent-primary-soft/90',
            isPullReady && 'from-accent-primary via-accent-secondary to-accent-primary-soft',
          )}
        />

        {/* Interactive spider handle */}
        <button
          type="button"
          aria-label={computedLabel}
          aria-expanded={!isCollapsed}
          title={`${computedLabel} (click or pull down)`}
          onClick={handleClick}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          style={{ touchAction: 'none' }}
          className={cn(
            'pointer-events-auto group relative -mt-0.5 flex h-8 w-8 items-center justify-center rounded-full',
            'cursor-grab active:cursor-grabbing',
            'transition-transform duration-200 ease-out',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary',
            isBouncing && 'spider-bounce',
            isHovered && !isDragging && 'scale-110',
            isPullReady && 'scale-115',
          )}
        >
          {/* Subtle glow aura on hover / pull */}
          <span
            aria-hidden="true"
            className={cn(
              'absolute inset-0.5 rounded-full transition-opacity duration-200',
              'bg-radial from-accent-primary/30 via-accent-secondary/15 to-transparent blur-[2px]',
              isHovered || isDragging ? 'opacity-100' : 'opacity-0',
            )}
          />

          {/* Tiny cute spider SVG */}
          <svg
            viewBox="0 0 32 32"
            className={cn(
              'relative h-6 w-6 drop-shadow-sm transition-transform duration-200',
              isDragging && 'scale-95',
            )}
            aria-hidden="true"
          >
            {/* Left & Right Spider Legs */}
            <g
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-accent-primary-soft"
            >
              <path d="M11 14 C7 11, 5 12, 4 15" />
              <path d="M10.5 17 C6.5 16, 4.5 18, 4 21" />
              <path d="M11 20 C7.5 21, 6 23.5, 6 26" />
              <path d="M12.5 22 C10 24.5, 9.5 26.5, 10 28" />

              <path d="M21 14 C25 11, 27 12, 28 15" />
              <path d="M21.5 17 C25.5 16, 27.5 18, 28 21" />
              <path d="M21 20 C24.5 21, 26 23.5, 26 26" />
              <path d="M19.5 22 C22 24.5, 22.5 26.5, 22 28" />
            </g>

            {/* Abdomen */}
            <ellipse
              cx="16"
              cy="13.5"
              rx="5.5"
              ry="4.8"
              className="fill-bg-card stroke-accent-secondary"
              strokeWidth="1.5"
            />
            {/* Subtle violet marking */}
            <circle cx="16" cy="12.5" r="1.6" className="fill-accent-secondary/75" />

            {/* Head */}
            <circle
              cx="16"
              cy="20"
              r="4.2"
              className="fill-bg-elevated stroke-accent-primary"
              strokeWidth="1.5"
            />

            {/* Cute expressive eyes */}
            <circle cx="14.3" cy="20.4" r="1.15" className="fill-white" />
            <circle cx="17.7" cy="20.4" r="1.15" className="fill-white" />
            <circle cx="14.5" cy="20.3" r="0.55" className="fill-accent-primary" />
            <circle cx="17.5" cy="20.3" r="0.55" className="fill-accent-primary" />
          </svg>
        </button>
      </div>
    </div>
  )
}
