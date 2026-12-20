export const PHANTOM_MESSAGES = Object.freeze([
  'Hiiii! Welcome here!',
  'Psst... someone is signing in!',
  'Oh! A new adventure?',
  "Take your time. I'm floating here!",
  'Hehe, hello there!',
  'You found me!',
  'A little magic makes everything better!',
  'Welcome back, human!',
  'Oops! Almost floated away!',
  "I hope you're having a lovely day!",
])

/**
 * Picks a random Phantom message without repeating the previous message.
 */
export function pickNextPhantomMessage(
  previousMessage = '',
  randomFn = Math.random,
) {
  const candidates = PHANTOM_MESSAGES.filter((msg) => msg !== previousMessage)
  const pool = candidates.length > 0 ? candidates : PHANTOM_MESSAGES
  const index = Math.min(
    pool.length - 1,
    Math.max(0, Math.floor(randomFn() * pool.length)),
  )
  return pool[index]
}

/**
 * Scales Phantom dynamically to fit mobile screens without crowding.
 */
export function computePhantomSize(viewportWidth, viewportHeight) {
  if (viewportWidth < 360 || viewportHeight < 560) return 50
  if (viewportWidth < 400) return 56
  return 62
}

/**
 * Determines whether there is safe decorative space for Phantom without
 * blocking inputs, buttons, short landscape screens, or mobile keyboards.
 */
export function isPhantomSpaceSafe({
  viewportWidth,
  viewportHeight,
  isKeyboardOpen = false,
  isInputFocused = false,
}) {
  if (viewportWidth >= 768) return false
  if (viewportWidth < 300 || viewportHeight < 460) return false
  if (isKeyboardOpen || isInputFocused) return false
  return true
}

/**
 * Computes safe decorative waypoints in the outer corners of MobileAuthLayout
 * so Phantom never overlaps the centered ivory form card or brand header.
 */
export function getPhantomSafeWaypoints({
  viewportWidth,
  viewportHeight,
  size = 56,
}) {
  const padX = 10
  const maxX = Math.max(padX, viewportWidth - size - padX)
  const topY = 18

  const waypoints = [
    { x: padX, y: topY, zone: 'top-left' },
    { x: maxX, y: topY, zone: 'top-right' },
  ]

  // Only use lower corners on taller mobile screens where space exists below the footer
  if (viewportHeight >= 760) {
    const bottomY = Math.max(topY + 80, viewportHeight - size - 20)
    waypoints.push(
      { x: padX, y: bottomY, zone: 'bottom-left' },
      { x: maxX, y: bottomY, zone: 'bottom-right' },
    )
  }

  return waypoints
}

/**
 * Picks a safe waypoint different from the current zone when possible.
 */
export function pickNextWaypoint(
  waypoints,
  currentZone = '',
  randomFn = Math.random,
) {
  if (!Array.isArray(waypoints) || waypoints.length === 0) {
    return { x: 10, y: 18, zone: 'top-left' }
  }
  const candidates = waypoints.filter((wp) => wp.zone !== currentZone)
  const pool = candidates.length > 0 ? candidates : waypoints
  const index = Math.min(
    pool.length - 1,
    Math.max(0, Math.floor(randomFn() * pool.length)),
  )
  return pool[index]
}

/**
 * Aligns the speech bubble so it stays inside the viewport horizontally and vertically.
 */
export function getBubblePlacement(waypoint, viewportWidth) {
  const isRightSide = waypoint.x > viewportWidth / 2
  const isTopZone = String(waypoint.zone).startsWith('top')

  return {
    horizontalClass: isRightSide ? 'right-0' : 'left-0',
    verticalClass: isTopZone ? 'top-full mt-1.5' : 'bottom-full mb-1.5',
  }
}
