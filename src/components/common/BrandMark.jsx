import { Sparkles } from 'lucide-react'
import { APP_CONFIG } from '../../constants/app.js'

/**
 * Brand mark combining the EIDOLON emblem and wordmark.
 */
export function BrandMark() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-electric-500/30 bg-electric-500/10 text-electric-400">
        <Sparkles className="h-4 w-4" aria-hidden="true" />
      </div>
      <span className="text-sm font-semibold tracking-[0.2em] text-slate-100">
        {APP_CONFIG.name}
      </span>
    </div>
  )
}
