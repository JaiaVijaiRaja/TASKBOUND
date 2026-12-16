import { Sparkles } from 'lucide-react'
import { APP_CONFIG } from '../../constants/app.js'

/**
 * Brand mark combining the TASKBOUND emblem and wordmark.
 */
export function BrandMark() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent-primary/30 bg-accent-primary/10 text-accent-primary-soft">
        <Sparkles className="h-4 w-4" aria-hidden="true" />
      </div>
      <span className="text-sm font-semibold tracking-[0.2em] text-text-primary">
        {APP_CONFIG.name}
      </span>
    </div>
  )
}
