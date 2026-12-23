import { BrandMark } from '../../components/common/BrandMark.jsx'

/**
 * Mobile & Tablet (< 1024px) black-and-gold authentication layout.
 * Desktop (>= 1024px) continues using AuthLayout unchanged.
 */
export function MobileAuthLayout({ title, subtitle, children, footer }) {
  return (
    <div
      data-auth-experience="mobile-phoenix"
      className="relative flex min-h-dvh w-full flex-col items-center justify-start overflow-x-clip bg-[#090806] px-4 pt-7 pb-[calc(1.75rem+env(safe-area-inset-bottom))] text-[#F7EFD8] md:justify-center md:px-6 md:py-10"
    >
      {/* Subtle warm-gold ambient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,95,0.16)_0%,rgba(168,132,62,0.06)_42%,transparent_72%)]"
      />

      {/* Minimal geometric gold hairlines & diamond accents */}
      <svg
        aria-hidden="true"
        viewBox="0 0 390 844"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none fixed inset-0 h-full w-full opacity-45"
      >
        <line x1="-20" y1="120" x2="170" y2="-10" stroke="#C9A86A" strokeWidth="0.7" strokeOpacity="0.45" />
        <line x1="230" y1="-10" x2="410" y2="140" stroke="#C9A86A" strokeWidth="0.7" strokeOpacity="0.35" />
        <line x1="260" y1="850" x2="410" y2="700" stroke="#C9A86A" strokeWidth="0.7" strokeOpacity="0.35" />
        <line x1="-15" y1="710" x2="120" y2="850" stroke="#C9A86A" strokeWidth="0.7" strokeOpacity="0.3" />
        <circle cx="34" cy="195" r="24" stroke="#C9A86A" strokeWidth="0.6" strokeOpacity="0.22" />
        <circle cx="356" cy="160" r="18" stroke="#C9A86A" strokeWidth="0.6" strokeOpacity="0.2" />
      </svg>

      <div className="relative z-10 flex w-full max-w-[430px] flex-col items-center md:max-w-[490px]">
        {/* Actual TASKBOUND BrandMark */}
        <div className="flex flex-col items-center gap-1.5 text-center">
          <BrandMark />
          <p className="text-[10px] font-medium tracking-[0.26em] text-[#C9A86A]/85 uppercase">
            Plan · Complete · Level Up
          </p>
        </div>

        {/* Serif Hero Heading + Diamond Divider */}
        <header className="mt-5 mb-5 flex flex-col items-center text-center">
          <h1 className="font-serif text-[1.85rem] font-semibold leading-tight tracking-tight text-[#F7EFD8] md:text-[2.15rem]">
            {title}
          </h1>

          <div aria-hidden="true" className="my-2.5 flex items-center gap-2.5">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#C9A86A]/70" />
            <span className="h-2 w-2 rotate-45 bg-[#D4AF5F]" />
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#C9A86A]/70" />
          </div>

          {subtitle && (
            <p className="max-w-[300px] text-xs leading-relaxed text-[#D8CCB4]/85 md:max-w-[360px] md:text-sm">
              {subtitle}
            </p>
          )}
        </header>

        {/* Warm Ivory Form Panel */}
        <section
          data-phantom-avoid="form"
          className="w-full min-w-0 rounded-[26px] border border-[#C9A86A]/45 bg-[#FAF0D7] px-5 py-6 text-[#1A1611] shadow-[0_24px_60px_rgba(0,0,0,0.65)] md:px-7 md:py-7"
        >
          {children}
        </section>

        {footer && (
          <footer className="mt-5 text-center text-xs text-[#D8CCB4]/85">
            {footer}
          </footer>
        )}
      </div>
    </div>
  )
}
