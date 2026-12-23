/**
 * Mobile & Tablet (< 1024px) Deep Purple Gradient + Subtle Gold Accent shell
 * shared across Email Verification, Onboarding, and Pet Selection.
 */
export function MobileNebulaShell({ children }) {
  return (
    <div
      data-onboarding-experience="mobile-nebula"
      className="relative flex min-h-dvh w-full flex-col justify-start overflow-x-clip bg-[#0B0614] px-3.5 pt-5 pb-[calc(1.75rem+env(safe-area-inset-bottom))] text-slate-100 md:justify-center md:px-6 md:py-10"
    >
      {/* Deep purple ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.22)_0%,rgba(88,28,135,0.16)_42%,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_88%_88%,rgba(212,175,95,0.10)_0%,transparent_52%)]"
      />

      {/* Restrained gold geometric hairlines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 390 844"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none fixed inset-0 h-full w-full opacity-35"
      >
        <line x1="-20" y1="90" x2="150" y2="-10" stroke="#D4AF5F" strokeWidth="0.7" strokeOpacity="0.45" />
        <line x1="250" y1="-10" x2="410" y2="120" stroke="#D4AF5F" strokeWidth="0.7" strokeOpacity="0.35" />
        <line x1="270" y1="850" x2="410" y2="710" stroke="#D4AF5F" strokeWidth="0.7" strokeOpacity="0.3" />
      </svg>

      <div className="relative z-10 mx-auto w-full min-w-0 max-w-lg md:max-w-xl">
        {children}
      </div>
    </div>
  )
}
