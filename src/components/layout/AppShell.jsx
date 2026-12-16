import { BrandMark } from '../common/BrandMark.jsx'

/**
 * Minimal top-level layout shell framing the application header and main viewport.
 */
export function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-midnight-950 text-slate-100">
      <header className="border-b border-slate-800/70 bg-midnight-900/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <BrandMark />
          <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-400">
            Session 01 · Foundation
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-12">{children}</main>
    </div>
  )
}
