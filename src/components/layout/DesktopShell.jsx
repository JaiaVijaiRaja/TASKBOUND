import { cn } from '../../utils/cn.js'
import { Sidebar } from './Sidebar.jsx'
import { SpiderThreadController } from './SpiderThreadController.jsx'
import { Topbar } from './Topbar.jsx'

/**
 * Dedicated Desktop presentation shell (>= 1024px):
 * Preserves the full collapsible sidebar, hanging spider thread controller,
 * sticky topbar, and max-w-6xl main content container.
 */
export function DesktopShell({
  pageTitle,
  isSidebarCollapsed,
  onToggleSidebar,
  banners,
  children,
}) {
  return (
    <>
      <Sidebar isCollapsed={isSidebarCollapsed} />

      <div
        className={cn(
          'pointer-events-none fixed top-0 z-40',
          'transition-[left] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          isSidebarCollapsed ? 'left-3' : 'left-[242px]',
        )}
      >
        <SpiderThreadController
          isCollapsed={isSidebarCollapsed}
          onToggle={onToggleSidebar}
        />
      </div>

      <div
        className={cn(
          'flex min-h-screen min-w-0 flex-col transition-[padding] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          isSidebarCollapsed ? 'pl-0' : 'pl-64',
        )}
      >
        <Topbar
          title={pageTitle}
          isSidebarCollapsed={isSidebarCollapsed}
        />

        <main className="w-full min-w-0 flex-1 px-8 py-8">
          <div className="mx-auto w-full min-w-0 max-w-6xl">
            {banners}
            {children}
          </div>
        </main>
      </div>
    </>
  )
}
