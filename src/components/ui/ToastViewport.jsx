import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import { NOTIFICATION_TYPES } from '../../services/errors/errorTypes.js'
import { cn } from '../../utils/cn.js'

const TYPE_STYLES = {
  [NOTIFICATION_TYPES.SUCCESS]: {
    icon: CheckCircle2,
    border: 'border-success/35',
    iconColor: 'text-success',
    role: 'status',
    ariaLive: 'polite',
  },
  [NOTIFICATION_TYPES.ERROR]: {
    icon: AlertCircle,
    border: 'border-error/40',
    iconColor: 'text-error',
    role: 'alert',
    ariaLive: 'assertive',
  },
  [NOTIFICATION_TYPES.WARNING]: {
    icon: AlertTriangle,
    border: 'border-warning/40',
    iconColor: 'text-warning',
    role: 'status',
    ariaLive: 'polite',
  },
  [NOTIFICATION_TYPES.INFO]: {
    icon: Info,
    border: 'border-accent-primary/35',
    iconColor: 'text-accent-primary-soft',
    role: 'status',
    ariaLive: 'polite',
  },
}

/**
 * Accessible global toast viewport supporting Light and Dark themes.
 */
export function ToastViewport({ notifications, onDismiss }) {
  if (!notifications || notifications.length === 0) return null

  const isLightMainApp =
    typeof document !== 'undefined' &&
    Boolean(document.querySelector('[data-app-theme="light"]'))

  return (
    <div
      aria-label="Notifications"
      className={cn(
        'pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:bottom-6 sm:right-6',
        isLightMainApp && 'taskbound-theme-light',
      )}
    >
      {notifications.map((item) => {
        const cfg =
          TYPE_STYLES[item.type] || TYPE_STYLES[NOTIFICATION_TYPES.INFO]
        const Icon = cfg.icon
        return (
          <div
            key={item.id}
            role={cfg.role}
            aria-live={cfg.ariaLive}
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-xl border bg-bg-card p-3.5 shadow-lg shadow-black/25 backdrop-blur-sm transition-all duration-200',
              cfg.border,
            )}
          >
            <Icon
              className={cn('mt-0.5 h-4 w-4 shrink-0', cfg.iconColor)}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 space-y-0.5">
              {item.title && (
                <p className="text-xs font-semibold text-text-primary">
                  {item.title}
                </p>
              )}
              <p className="text-xs leading-relaxed text-text-secondary">
                {item.message}
              </p>
              {item.refId && (
                <p className="text-[10px] font-mono text-text-muted">
                  Ref: {item.refId}
                </p>
              )}
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => onDismiss(item.id)}
              className="rounded-md p-1 text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
