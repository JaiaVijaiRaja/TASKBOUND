/**
 * Clearly separated preview/placeholder data for the Session 07 Dashboard UI.
 * Will be replaced by live Supabase queries and calculations in later sessions.
 */

export const PREVIEW_OVERVIEW = {
  completedToday: 3,
  pendingTasks: 2,
  currentStreakDays: 4,
  fallbackPetXp: 0,
}

export const PREVIEW_TASKS = [
  {
    id: 'preview-1',
    title: 'Review sprint priorities and morning plan',
    priority: 'High',
    dueTime: '09:30 AM',
    completed: true,
  },
  {
    id: 'preview-2',
    title: 'Complete deep work block on core module',
    priority: 'High',
    dueTime: '11:30 AM',
    completed: true,
  },
  {
    id: 'preview-3',
    title: 'Send project status update to team',
    priority: 'Medium',
    dueTime: '02:00 PM',
    completed: true,
  },
  {
    id: 'preview-4',
    title: 'Organize notes for tomorrow’s session',
    priority: 'Low',
    dueTime: '05:00 PM',
    completed: false,
  },
  {
    id: 'preview-5',
    title: 'Evening wrap-up and inbox zero check',
    priority: 'Medium',
    dueTime: '07:00 PM',
    completed: false,
  },
]

export const PREVIEW_DAILY_PROGRESS = {
  completed: 3,
  total: 5,
}
