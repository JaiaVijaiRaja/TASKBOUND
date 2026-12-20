import {
  Briefcase,
  Building2,
  Code2,
  GraduationCap,
  Info,
  Layers,
  Tag,
  UserCheck,
} from 'lucide-react'
import { BrandMark } from '../../components/common/BrandMark.jsx'
import { Badge } from '../../components/ui/Badge.jsx'
import { APP_CONFIG } from '../../constants/app.js'
import { SettingsSection } from './SettingsSection.jsx'

const TECH_STACK = [
  'React',
  'JavaScript',
  'Vite',
  'Tailwind CSS',
  'Supabase',
  'PostgreSQL',
]

/**
 * About TASKBOUND and Developer Information cards for the Settings page.
 */
export function AboutSection() {
  return (
    <div className="space-y-6">
      <SettingsSection
        title="About TASKBOUND"
        description="Application identity, version metadata, and technology stack."
      >
        <div className="space-y-5">
          <div className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-bg-secondary/60 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <BrandMark />
              <p className="text-xs font-medium text-accent-primary-soft">
                Turn Tasks Into Progress.
              </p>
            </div>
            <Badge variant="primary">v{APP_CONFIG.version}</Badge>
          </div>

          <p className="text-sm leading-relaxed text-text-secondary">
            TASKBOUND transforms everyday productivity into an engaging
            progression experience. Organize your tasks, build consistent habits,
            earn XP, collect virtual companions, and watch your pets evolve as you
            achieve your goals.
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-border-subtle bg-bg-secondary/40 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-text-muted">
                <Tag className="h-3.5 w-3.5 text-accent-secondary-soft" aria-hidden="true" />
                <span>Category</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-text-primary">
                Productivity &amp; Gamification
              </p>
            </div>

            <div className="rounded-lg border border-border-subtle bg-bg-secondary/40 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-text-muted">
                <Info className="h-3.5 w-3.5 text-accent-primary-soft" aria-hidden="true" />
                <span>Version</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-text-primary">
                {APP_CONFIG.version}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-text-secondary">
              <Layers className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
              <span>Technologies</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {TECH_STACK.map((tech) => (
                <Badge key={tech} variant="neutral">
                  {tech}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Developer Information"
        description="Creator and academic background behind TASKBOUND."
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-border-subtle bg-bg-secondary/50 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-text-muted">
              <UserCheck className="h-3.5 w-3.5 text-accent-primary-soft" aria-hidden="true" />
              <span>Developer</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-text-primary">
              JAIA VIJAI RAJA PE
            </p>
          </div>

          <div className="rounded-lg border border-border-subtle bg-bg-secondary/50 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-text-muted">
              <Briefcase className="h-3.5 w-3.5 text-accent-secondary-soft" aria-hidden="true" />
              <span>Designation</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-text-primary">
              Founder &amp; Developer
            </p>
          </div>

          <div className="rounded-lg border border-border-subtle bg-bg-secondary/50 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-text-muted">
              <GraduationCap className="h-3.5 w-3.5 text-accent-primary-soft" aria-hidden="true" />
              <span>Education</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-text-primary">
              B.Tech Computer Science and Engineering
            </p>
          </div>

          <div className="rounded-lg border border-border-subtle bg-bg-secondary/50 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-text-muted">
              <Building2 className="h-3.5 w-3.5 text-accent-secondary-soft" aria-hidden="true" />
              <span>Institution</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-text-primary">
              SRM Institute of Science and Technology
            </p>
          </div>

          <div className="rounded-lg border border-border-subtle bg-bg-secondary/50 p-3.5 sm:col-span-2">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-text-muted">
              <Code2 className="h-3.5 w-3.5 text-accent-primary-soft" aria-hidden="true" />
              <span>Project</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-text-primary">
              {APP_CONFIG.name}
            </p>
          </div>
        </div>
      </SettingsSection>
    </div>
  )
}
