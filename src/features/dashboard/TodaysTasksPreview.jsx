import { ArrowRight, CheckCircle2, Circle, ClipboardList, Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'
import { ROUTES } from '../../constants/app.js'
import { cn } from '../../utils/cn.js'

const PRIORITY_VARIANTS = {
  High: 'error',
  Medium: 'warning',
  Low: 'neutral',
}

/**
 * Read-only preview of today's scheduled tasks with empty-state fallback.
 */
export function TodaysTasksPreview({ tasks = [] }) {
  const navigate = useNavigate()

  return (
    <Card
      title="Today's Tasks"
      description="Preview of your daily priorities."
      headerAction={
        <SecondaryButton
          size="sm"
          onClick={() => navigate(ROUTES.TASKS)}
        >
          <span className="inline-flex items-center gap-1.5">
            <span>View All Tasks</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </SecondaryButton>
      }
    >
      {tasks.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No tasks scheduled for today"
          description="Add your first task to start organizing your day and building momentum."
          action={
            <PrimaryButton
              size="sm"
              leftIcon={Plus}
              onClick={() => navigate(ROUTES.TASKS)}
            >
              Add Your First Task
            </PrimaryButton>
          }
        />
      ) : (
        <ul className="divide-y divide-border-subtle">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                {task.completed ? (
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-success"
                    aria-label="Completed"
                  />
                ) : (
                  <Circle
                    className="h-4 w-4 shrink-0 text-text-muted"
                    aria-label="Pending"
                  />
                )}
                <div className="min-w-0">
                  <p
                    className={cn(
                      'truncate text-sm font-medium',
                      task.completed
                        ? 'text-text-muted line-through'
                        : 'text-text-primary',
                    )}
                  >
                    {task.title}
                  </p>
                  {task.dueTime && (
                    <p className="text-xs text-text-muted">Due {task.dueTime}</p>
                  )}
                </div>
              </div>

              <Badge variant={PRIORITY_VARIANTS[task.priority] ?? 'neutral'}>
                {task.priority}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
