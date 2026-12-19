import { useId } from 'react'
import { APP_CONFIG } from '../../constants/app.js'

/**
 * Brand mark matching TASKBOUND's rounded-check + sparkle emblem and wordmark.
 * Uses a unique SVG gradient ID per instance so hidden/offscreen instances never
 * break stroke gradient resolution in visible drawers or headers.
 */
export function BrandMark({ compactOnNarrow = false }) {
  const rawId = useId()
  const gradientId = `taskbound-brand-grad-${rawId.replace(/:/g, '')}`

  return (
    <div className="inline-flex items-center gap-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-accent-primary/35 bg-bg-secondary/90 shadow-sm shadow-accent-primary/10">
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="h-5 w-5 shrink-0"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={gradientId}
              x1="4"
              y1="6"
              x2="28"
              y2="26"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="55%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
          <path
            d="M20 6H10.5C7.46 6 5 8.46 5 11.5v10C5 24.54 7.46 27 10.5 27h10c3.04 0 5.5-2.46 5.5-5.5V16"
            stroke={`url(#${gradientId})`}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M11 16.5l3.5 3.5 9-9"
            stroke={`url(#${gradientId})`}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M25.5 3.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"
            fill={`url(#${gradientId})`}
          />
        </svg>
      </div>
      <span
        className={
          compactOnNarrow
            ? 'hidden text-sm font-bold tracking-[0.2em] text-text-primary min-[380px]:inline'
            : 'text-sm font-bold tracking-[0.2em] text-text-primary'
        }
      >
        TASK<span className="bg-gradient-to-r from-accent-primary-soft to-accent-secondary-soft bg-clip-text text-transparent">BOUND</span>
      </span>
      <span className="sr-only">{APP_CONFIG.name}</span>
    </div>
  )
}
