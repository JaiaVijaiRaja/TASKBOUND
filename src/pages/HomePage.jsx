import { Layers, ShieldCheck } from 'lucide-react'
import { Surface } from '../components/ui/Surface.jsx'
import { useApp } from '../hooks/useApp.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

/**
 * Initial foundation landing view verifying layout, design tokens, and icon rendering.
 */
export function HomePage() {
  const { appName, version } = useApp()
  useDocumentTitle('Foundation')

  return (
    <section className="mx-auto max-w-2xl">
      <Surface className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-electric-400">
          <Layers className="h-4 w-4" aria-hidden="true" />
          <span>Project Foundation Ready</span>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          {appName}
        </h1>

        <p className="text-sm leading-relaxed text-slate-400">
          Core React, Vite, Tailwind CSS, and Lucide architecture initialized.
          Feature modules, authentication, and Supabase integration will be built
          in upcoming sessions.
        </p>

        <div className="flex items-center gap-2 border-t border-slate-800/80 pt-4 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-violet-400" aria-hidden="true" />
          <span>Build v{version} · Modular Architecture Active</span>
        </div>
      </Surface>
    </section>
  )
}
