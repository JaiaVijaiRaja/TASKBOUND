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

export const MIN_PHANTOM_SIZE = 42
export const MAX_PHANTOM_SIZE = 62
export const PORTRAIT_CORNER_ORDER = Object.freeze([
  'top-left',
  'top-right',
  'bottom-right',
  'bottom-left',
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
 * Dynamically scales Phantom proportionally to available viewport dimensions
 * while keeping it within [42px, 62px] and smaller than the available area.
 */
export function computePhantomSize(availableWidth, availableHeight) {
  const safeW = Number.isFinite(availableWidth) && availableWidth > 0 ? availableWidth : 375
  const safeH = Number.isFinite(availableHeight) && availableHeight > 0 ? availableHeight : 667

  const proportional = Math.round(Math.min(safeW * 0.135, safeH * 0.082))
  const maxAllowed = Math.max(24, Math.floor(Math.min(safeW, safeH) * 0.4))
  const bounded = Math.max(MIN_PHANTOM_SIZE, Math.min(MAX_PHANTOM_SIZE, proportional))
  return Math.min(bounded, maxAllowed)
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
  if (viewportWidth < 280 || viewportHeight < 340) return false
  if (isKeyboardOpen || isInputFocused) return false
  return true
}

/**
 * Clamps any (x, y) position strictly inside [0, availableWidth - size] x [0, availableHeight - size].
 */
export function clampPhantomPosition(
  pos,
  { availableWidth, availableHeight, size },
) {
  const maxX = Math.max(0, availableWidth - size)
  const maxY = Math.max(0, availableHeight - size)
  return {
    ...pos,
    x: Math.min(Math.max(0, Math.round(pos?.x ?? 0)), maxX),
    y: Math.min(Math.max(0, Math.round(pos?.y ?? 0)), maxY),
  }
}

function rectsOverlap(a, b, padding = 6) {
  return (
    a.x < b.right + padding &&
    a.x + a.size > b.left - padding &&
    a.y < b.bottom + padding &&
    a.y + a.size > b.top - padding
  )
}

/**
 * Computes dynamic roaming boundaries and the 4 portrait-oriented corner positions:
 * 1. top-left -> 2. top-right -> 3. bottom-right -> 4. bottom-left -> repeat.
 * Filters out any corners that overlap blocked content rects (e.g. form card).
 */
export function computeRoamingPlan({
  availableWidth,
  availableHeight,
  size,
  safeArea = { top: 0, right: 0, bottom: 0, left: 0 },
  blockedRects = [],
}) {
  const safeW = Math.max(size, availableWidth)
  const safeH = Math.max(size, availableHeight)

  const baseMarginX = Math.max(8, Math.min(16, Math.round(safeW * 0.03)))
  const baseMarginY = Math.max(8, Math.min(16, Math.round(safeH * 0.02)))

  const minX = Math.min(safeW - size, baseMarginX + (safeArea.left || 0))
  const maxX = Math.max(minX, safeW - size - baseMarginX - (safeArea.right || 0))
  const minY = Math.min(safeH - size, baseMarginY + (safeArea.top || 0))
  const maxY = Math.max(minY, safeH - size - baseMarginY - (safeArea.bottom || 0))

  const rawCorners = [
    { zone: 'top-left', x: minX, y: minY },
    { zone: 'top-right', x: maxX, y: minY },
    { zone: 'bottom-right', x: maxX, y: maxY },
    { zone: 'bottom-left', x: minX, y: maxY },
  ].map((corner) =>
    clampPhantomPosition(corner, {
      availableWidth: safeW,
      availableHeight: safeH,
      size,
    }),
  )

  const nonOverlapping =
    Array.isArray(blockedRects) && blockedRects.length > 0
      ? rawCorners.filter(
          (corner) =>
            !blockedRects.some((rect) =>
              rectsOverlap({ x: corner.x, y: corner.y, size }, rect),
            ),
        )
      : rawCorners

  // If all 4 corners overlap on a very short screen, keep top corners as fallback
  const safeCorners =
    nonOverlapping.length > 0 ? nonOverlapping : rawCorners.slice(0, 2)

  return {
    bounds: {
      availableWidth: safeW,
      availableHeight: safeH,
      minX,
      maxX,
      minY,
      maxY,
      size,
    },
    allCorners: rawCorners,
    safeCorners,
  }
}

/**
 * Advances smoothly to the next corner in the portrait rectangular sequence.
 */
export function getNextCornerIndex(currentIndex, cornersLength) {
  if (!cornersLength || cornersLength <= 1) return 0
  return (currentIndex + 1) % cornersLength
}

/**
 * Aligns the speech bubble or floating gesture menu so it stays inside the viewport.
 */
export function getBubblePlacement(waypoint, viewportWidth, viewportHeight = 800, size = 56) {
  const isRightSide = (waypoint?.x ?? 0) + size / 2 > viewportWidth / 2
  const isBottomHalf = (waypoint?.y ?? 0) + size / 2 > viewportHeight / 2

  return {
    horizontalClass: isRightSide ? 'right-0' : 'left-0',
    verticalClass: isBottomHalf ? 'bottom-full mb-2' : 'top-full mt-2',
  }
}
