import { useTheme } from '../../hooks/useTheme.js'

/**
 * GPU-accelerated full-screen radial blackout and illumination overlay
 * originating from the hanging light bulb's exact viewport coordinates.
 * Driven by pure CSS keyframes from opacity: 0, scale(0) to prevent any
 * initial static circle frame before expansion.
 */
export function ThemeTransitionOverlay() {
  const { transitionState } = useTheme()
  if (!transitionState) return null

  const { id, direction, originX, originY, maxRadius } = transitionState
  const diameter = maxRadius * 2
  const isToLight = direction === 'to-light'

  return (
    <div
      key={id}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden motion-reduce:hidden"
    >
      <div
        style={{
          width: `${diameter}px`,
          height: `${diameter}px`,
          left: `${originX - maxRadius}px`,
          top: `${originY - maxRadius}px`,
          background: isToLight
            ? 'radial-gradient(circle, rgba(254, 240, 138, 0.52) 0%, rgba(253, 224, 71, 0.24) 36%, rgba(251, 191, 36, 0.08) 66%, transparent 82%)'
            : 'radial-gradient(circle, rgba(6, 9, 19, 0.96) 0%, rgba(6, 9, 19, 0.94) 68%, rgba(251, 191, 36, 0.14) 84%, transparent 100%)',
          willChange: 'transform, opacity',
        }}
        className={
          isToLight
            ? 'bulb-light-wave absolute rounded-full'
            : 'bulb-dark-wave absolute rounded-full'
        }
      />
    </div>
  )
}
