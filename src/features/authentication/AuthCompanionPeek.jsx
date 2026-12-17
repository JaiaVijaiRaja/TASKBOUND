import { useState } from 'react'
import { Cat, Flame, Moon, Shield, Sparkles } from 'lucide-react'
import { cn } from '../../utils/cn.js'

const MINI_COMPANIONS = [
  { id: 'dragon', name: 'Ember Drake', note: 'Click to cycle companions', icon: Shield, tone: 'text-sky-300 border-sky-400/40 bg-sky-500/15' },
  { id: 'phoenix', name: 'Ash Chick', note: 'Grows with every task', icon: Flame, tone: 'text-amber-300 border-amber-400/40 bg-amber-500/15' },
  { id: 'shadow-wolf', name: 'Dusk Pup', note: 'Tracks your daily streaks', icon: Moon, tone: 'text-violet-300 border-violet-400/40 bg-violet-500/15' },
  { id: 'cat', name: 'Kitten', note: 'Ready for your quests', icon: Cat, tone: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/15' },
]

/**
 * Interactive mini companion widget in the corner of the authentication card.
 * Clicking cycles through starter companions with a subtle tooltip reaction.
 */
export function AuthCompanionPeek({ visitorName = '' }) {
  const [index, setIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)

  const companion = MINI_COMPANIONS[index]
  const Icon = companion.icon
  const greeting = visitorName.trim()
    ? `Hi ${visitorName.trim()}! (${companion.name})`
    : `${companion.name} · ${companion.note}`

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <button
        type="button"
        onClick={() => setIndex((prev) => (prev + 1) % MINI_COMPANIONS.length)}
        aria-label={`Interactive companion preview: ${companion.name}. Click to switch.`}
        className={cn(
          'group flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-200',
          'hover:-translate-y-0.5 hover:scale-105 active:scale-95',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft',
          companion.tone,
        )}
      >
        <Icon className="h-5 w-5 transition-transform duration-200 group-hover:rotate-6" aria-hidden="true" />
        <Sparkles
          className="absolute -right-1 -top-1 h-3 w-3 text-slate-100 opacity-80"
          aria-hidden="true"
        />
      </button>

      {isHovered && (
        <div
          role="tooltip"
          className="pointer-events-none absolute right-0 top-full z-20 mt-2 whitespace-nowrap rounded-lg border border-border-strong bg-bg-elevated/95 px-2.5 py-1 text-[11px] font-medium text-text-primary shadow-lg backdrop-blur-sm"
        >
          {greeting}
        </div>
      )}
    </div>
  )
}
