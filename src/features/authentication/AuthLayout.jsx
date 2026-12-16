import { BrandMark } from '../../components/common/BrandMark.jsx'
import { APP_CONFIG } from '../../constants/app.js'

/**
 * Centered, responsive authentication shell matching TASKBOUND's dark SaaS aesthetic.
 */
export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-x-hidden bg-bg-primary px-4 py-10 sm:px-6 lg:px-8">
      {/* Subtle atmospheric backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.08),transparent_70%)]"
      />

      <div className="relative mx-auto w-full max-w-md space-y-6">
        <div className="flex flex-col items-center space-y-2 text-center">
          <BrandMark />
          <p className="type-caption text-text-secondary">
            {APP_CONFIG.tagline}
          </p>
        </div>

        <section className="rounded-xl border border-border-subtle bg-bg-card p-6 shadow-lg shadow-black/25 sm:p-8">
          <header className="mb-6 space-y-1.5">
            <h1 className="type-page-heading text-xl sm:text-2xl">{title}</h1>
            {subtitle && <p className="type-body">{subtitle}</p>}
          </header>

          {children}
        </section>

        {footer && (
          <div className="text-center text-xs text-text-secondary">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
