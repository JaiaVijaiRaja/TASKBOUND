import { useTheme } from '../../hooks/useTheme.js'
import { cn } from '../../utils/cn.js'

/**
 * GPU-accelerated full-screen radial blackout and illumination overlay
 * originating from the hanging light bulb's exact viewport coordinates.
 */
export function ThemeTransitionOverlay() {
  const { transitionState } = useTheme()
  if (!transitionState) return null

  const { direction, phase, originX, originY, maxRadius } = transitionState
  const isReveal = phase === 'reveal'
  const isSettle = phase === 'settle'
  const diameter = maxRadius * 2

  if (direction === 'to-light') {
    return (
      <div
        aria-hidden="true"
        className={cn(
          'fixed inset-0 z-[70] pointer-events-none overflow-hidden transition-opacity duration-200 ease-out motion-reduce:hidden',
          isSettle ? 'opacity-0' : 'opacity-100',
        )}
      >
        {/* Warm radial illumination wave expanding via GPU transform */}
        <div
          style={{
            width: `${diameter}px`,
            height: `${diameter}px`,
            left: `${originX - maxRadius}px`,
            top: `${originY - maxRadius}px`,
            transform: isReveal || isSettle ? 'scale(1)' : 'scale(0.02)',
            opacity: isSettle ? 0 : 1,
            background:
              'radial-gradient(circle, rgba(254, 240, 138, 0.55) 0%, rgba(253, 224, 71, 0.25) 35%, rgba(251, 191, 36, 0.08) 65%, transparent 80%)',
            transition:
              'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out',
            willChange: 'transform, opacity',
          }}
          className="absolute rounded-full"
        />
      </div>
    )
  }

  // direction === 'to-dark'
  return (
    <div
      aria-hidden="true"
      className={cn(
        'fixed inset-0 z-[70] pointer-events-none overflow-hidden transition-opacity duration-200 ease-out motion-reduce:hidden',
        isSettle ? 'opacity-0' : 'opacity-100',
      )}
    >
      {/* Smooth circular darkness wave expanding via GPU transform */}
      <div
        style={{
          width: `${diameter}px`,
          height: `${diameter}px`,
          left: `${originX - maxRadius}px`,
          top: `${originY - maxRadius}px`,
          transform: isReveal || isSettle ? 'scale(1)' : 'scale(0.01)',
          background:
            'radial-gradient(circle, rgba(6, 9, 19, 0.96) 0%, rgba(6, 9, 19, 0.94) 68%, rgba(6, 9, 19, 0.65) 86%, transparent 100%)',
          transition: 'transform 400ms cubic-bezier(0.22, 1, 0.36, 1)',
          willChange: 'transform',
        }}
        className="absolute rounded-full"
      />
    </div>
  )
}
