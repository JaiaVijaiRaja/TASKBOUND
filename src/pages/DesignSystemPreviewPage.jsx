import { useState } from 'react'
import {
  Bell,
  Flame,
  Inbox,
  Plus,
  Search,
  Settings,
  Shield,
  Sparkles,
} from 'lucide-react'
import {
  Badge,
  Card,
  Checkbox,
  EmptyState,
  IconButton,
  InputField,
  LoadingIndicator,
  Modal,
  PrimaryButton,
  ProgressBar,
  SecondaryButton,
  Tooltip,
} from '../components/ui/index.js'
import { APP_CONFIG } from '../constants/app.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

const COLOR_SWATCHES = [
  { name: 'Primary BG', token: '--color-bg-primary', className: 'bg-bg-primary border border-border-strong' },
  { name: 'Secondary BG', token: '--color-bg-secondary', className: 'bg-bg-secondary border border-border-strong' },
  { name: 'Card BG', token: '--color-bg-card', className: 'bg-bg-card border border-border-strong' },
  { name: 'Electric Blue', token: '--color-accent-primary', className: 'bg-accent-primary' },
  { name: 'Violet', token: '--color-accent-secondary', className: 'bg-accent-secondary' },
  { name: 'Success', token: '--color-success', className: 'bg-success' },
  { name: 'Warning', token: '--color-warning', className: 'bg-warning' },
  { name: 'Error', token: '--color-error', className: 'bg-error' },
]

/**
 * Temporary design-system preview page showcasing TASKBOUND tokens and UI primitives.
 */
export function DesignSystemPreviewPage() {
  useDocumentTitle('Design System Preview')

  const [taskTitle, setTaskTitle] = useState('')
  const [checkedPrimary, setCheckedPrimary] = useState(true)
  const [checkedSecondary, setCheckedSecondary] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <div className="space-y-8">
      <header className="space-y-2 border-b border-border-subtle pb-6">
        <p className="type-caption uppercase tracking-widest text-accent-primary-soft">
          {APP_CONFIG.name} · Design System Preview
        </p>
        <h1 className="type-display">{APP_CONFIG.tagline}</h1>
        <p className="type-body max-w-2xl">
          Reusable dark-fantasy SaaS tokens, typography hierarchy, and interactive
          primitives built for desktop, laptop, tablet, and mobile viewports.
        </p>
      </header>

      {/* Colour Tokens */}
      <Card
        title="Colour System"
        description="Semantic palette tokens defined in src/styles/index.css."
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {COLOR_SWATCHES.map((swatch) => (
            <div key={swatch.name} className="space-y-2">
              <div className={`h-12 w-full rounded-lg ${swatch.className}`} />
              <div>
                <p className="text-xs font-medium text-text-primary">{swatch.name}</p>
                <p className="truncate text-[11px] text-text-muted">{swatch.token}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Typography & Buttons */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Typography Scale" description="Clean, readable hierarchy across viewports.">
          <div className="space-y-3">
            <div>
              <span className="type-caption">Display</span>
              <p className="type-display">Ascend Through Focus</p>
            </div>
            <div>
              <span className="type-caption">Page Heading</span>
              <p className="type-page-heading">Daily Quests & Streaks</p>
            </div>
            <div>
              <span className="type-caption">Section Heading</span>
              <p className="type-section-heading">Active Companion</p>
            </div>
            <div>
              <span className="type-caption">Body</span>
              <p className="type-body">
                Complete structured daily objectives to earn XP and evolve your companion.
              </p>
            </div>
            <div>
              <span className="type-caption">Caption</span>
              <p className="type-caption">Updated 2 minutes ago · 140 XP remaining</p>
            </div>
          </div>
        </Card>

        <Card
          title="Buttons & Tooltips"
          description="Primary, secondary, and icon actions with accessible focus rings."
        >
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <PrimaryButton leftIcon={Plus}>New Quest</PrimaryButton>
              <SecondaryButton leftIcon={Shield}>View Codex</SecondaryButton>
              <PrimaryButton loading>Saving</PrimaryButton>
              <PrimaryButton disabled>Disabled</PrimaryButton>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-border-subtle pt-4">
              <Tooltip content="Notifications">
                <IconButton icon={Bell} label="Notifications" />
              </Tooltip>
              <Tooltip content="System settings">
                <IconButton icon={Settings} label="System settings" />
              </Tooltip>
              <Tooltip content="Open preview modal" position="bottom">
                <SecondaryButton size="sm" onClick={() => setIsModalOpen(true)}>
                  Open Modal
                </SecondaryButton>
              </Tooltip>
            </div>
          </div>
        </Card>
      </div>

      {/* Badges, Progress & Loading */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card title="Badges & Indicators" description="Semantic status pills and loading feedback.">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="neutral">Neutral</Badge>
              <Badge variant="primary">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                +50 XP
              </Badge>
              <Badge variant="secondary">Stage II</Badge>
              <Badge variant="success">Completed</Badge>
              <Badge variant="warning">
                <Flame className="h-3 w-3" aria-hidden="true" />
                Streak at Risk
              </Badge>
              <Badge variant="error">Overdue</Badge>
            </div>

            <div className="flex flex-wrap items-center gap-6 border-t border-border-subtle pt-4">
              <LoadingIndicator size="sm" label="Syncing progress..." />
              <LoadingIndicator size="md" />
            </div>
          </div>
        </Card>

        <Card title="Progress Bars" description="Linear XP and completion tracking.">
          <div className="space-y-4">
            <ProgressBar
              label="Companion Evolution"
              value={680}
              max={1000}
              valueText="680 / 1,000 XP"
              variant="primary"
            />
            <ProgressBar
              label="Arcane Mastery"
              value={45}
              max={100}
              variant="secondary"
            />
            <ProgressBar
              label="Daily Completion"
              value={100}
              max={100}
              variant="success"
            />
          </div>
        </Card>
      </div>

      {/* Form Controls & Empty State */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Form Controls" description="Inputs and accessible checkboxes.">
          <div className="space-y-4">
            <InputField
              label="Quest Title"
              placeholder="e.g. Complete architecture review"
              leftIcon={Search}
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              helperText="Clear, actionable titles earn consistent momentum."
            />
            <InputField
              label="Invalid Example"
              defaultValue="Ab"
              error="Title must be at least 3 characters."
            />
            <div className="space-y-3 border-t border-border-subtle pt-4">
              <Checkbox
                label="Enable daily streak reminders"
                description="Receive a subtle prompt before your streak window closes."
                checked={checkedPrimary}
                onChange={(e) => setCheckedPrimary(e.target.checked)}
              />
              <Checkbox
                label="Auto-equip newly evolved companion"
                checked={checkedSecondary}
                onChange={(e) => setCheckedSecondary(e.target.checked)}
              />
            </div>
          </div>
        </Card>

        <Card
          title="Empty State"
          description="Structured fallback when a collection has no items."
          interactive
        >
          <EmptyState
            icon={Inbox}
            title="No active quests yet"
            description="Create your first daily task to begin earning XP and progressing your companion."
            action={
              <PrimaryButton size="sm" leftIcon={Plus}>
                Create First Quest
              </PrimaryButton>
            }
          />
        </Card>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Design System Modal"
        description="Supports Escape key dismissal, backdrop click, and responsive sizing."
        footer={
          <>
            <SecondaryButton size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton size="sm" onClick={() => setIsModalOpen(false)}>
              Confirm
            </PrimaryButton>
          </>
        }
      >
        <p className="type-body">
          This modal demonstrates the dark slate surface, subtle border contrast,
          and accessible dialog attributes for TASKBOUND.
        </p>
      </Modal>
    </div>
  )
}
