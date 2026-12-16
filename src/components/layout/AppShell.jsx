import { BrandMark } from '../common/BrandMark.jsx'

/**
 * Top-level responsive layout shell framing the application header and main viewport.
 */
export function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <header className="border-b border-border-subtle bg-bg-secondary/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandMark />
          <span className="rounded-full border border-accent-secondary/30 bg-accent-secondary/10 px-3 py-1 text-xs font-medium text-accent-secondary-soft">
            Session 02 · Design System
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        {children}
      </main>
    </div>
  )
}
