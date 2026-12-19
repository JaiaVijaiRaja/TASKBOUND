import { AuthCompanionPeek } from './AuthCompanionPeek.jsx'

/**
 * Responsive authentication shell positioning the interactive form card
 * directly over the backdrop's center capsule with gradient display headings
 * and an interactive corner companion widget.
 */
export function AuthLayout({
  title,
  accentTitle,
  subtitle,
  visitorName = '',
  backgroundImage = '/backgrounds/login-backdrop.png',
  topOffsetClass = 'pt-6 sm:pt-14 md:pt-20 lg:pt-[31vh]',
  children,
  footer,
}) {
  return (
    <div
      className={`relative flex min-h-screen flex-col items-center justify-start overflow-x-clip bg-bg-primary px-4 pb-8 sm:px-6 ${topOffsetClass}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('${backgroundImage}')` }}
      />

      <div className="relative z-10 w-full max-w-[545px]">
        <section className="relative flex min-h-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#566ec4]/50 bg-[#111831]/96 p-5 shadow-2xl shadow-black/75 backdrop-blur-xl sm:px-9 sm:py-7 lg:min-h-[57vh]">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/80 to-transparent"
          />

          <div>
            <header className="mb-5 flex items-start justify-between gap-4">
              <div className="min-w-0 space-y-1.5">
                <h1 className="font-display text-2xl font-bold tracking-tight text-text-primary sm:text-[1.75rem]">
                  {title}
                  {accentTitle && (
                    <>
                      {' '}
                      <span className="bg-gradient-to-r from-sky-400 via-blue-400 to-violet-400 bg-clip-text text-transparent">
                        {accentTitle}
                      </span>
                    </>
                  )}
                </h1>
                {subtitle && (
                  <p className="type-body text-text-secondary">{subtitle}</p>
                )}
              </div>

              <AuthCompanionPeek visitorName={visitorName} />
            </header>

            {children}
          </div>

          {footer && (
            <div className="mt-5 border-t border-border-subtle/60 pt-4 text-center text-xs text-text-secondary">
              {footer}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
