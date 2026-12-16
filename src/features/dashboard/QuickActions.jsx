import { BarChart3, CheckSquare, Plus, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'
import { ROUTES } from '../../constants/app.js'

/**
 * Quick navigation actions linking the dashboard to primary TASKBOUND views.
 */
export function QuickActions() {
  const navigate = useNavigate()

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <PrimaryButton
        size="sm"
        leftIcon={Plus}
        onClick={() => navigate(`${ROUTES.TASKS}?new=1`)}
      >
        Add Task
      </PrimaryButton>
      <SecondaryButton
        size="sm"
        leftIcon={CheckSquare}
        onClick={() => navigate(ROUTES.TASKS)}
      >
        View All Tasks
      </SecondaryButton>
      <SecondaryButton
        size="sm"
        leftIcon={Sparkles}
        onClick={() => navigate(ROUTES.PETS)}
      >
        View My Pets
      </SecondaryButton>
      <SecondaryButton
        size="sm"
        leftIcon={BarChart3}
        onClick={() => navigate(ROUTES.STATISTICS)}
      >
        View Statistics
      </SecondaryButton>
    </div>
  )
}
