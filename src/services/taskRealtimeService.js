/**
 * Pure Supabase Realtime reconciliation helpers for multi-device task sync.
 * Prevents cross-user leaks, duplicate inserts, and stale-timestamp overwrites.
 */

export function mapTaskFromRealtimeRow(row) {
  if (!row) return null
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? '',
    priority: row.priority ?? 'Medium',
    dueDate: row.due_date ?? '',
    dueTime: row.due_time ? String(row.due_time).slice(0, 5) : '',
    status: row.status ?? 'pending',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    completedAt: row.completed_at ?? null,
  }
}

function getTimeMs(iso) {
  if (!iso) return 0
  const ms = Date.parse(iso)
  return Number.isNaN(ms) ? 0 : ms
}

/**
 * Reconciles a Supabase Realtime postgres_changes payload into the current tasks array.
 */
export function applyRealtimeTaskEvent(tasks = [], payload, expectedUserId) {
  const list = Array.isArray(tasks) ? tasks : []
  const eventType = payload?.eventType
  const newRow = payload?.new
  const oldRow = payload?.old

  if (eventType === 'DELETE') {
    const deletedId = oldRow?.id
    if (!deletedId) return list
    if (expectedUserId && oldRow?.user_id && oldRow.user_id !== expectedUserId) {
      return list
    }
    return list.filter((task) => task.id !== deletedId)
  }

  if (!newRow?.id) return list
  if (expectedUserId && newRow.user_id && newRow.user_id !== expectedUserId) {
    return list
  }

  const mapped = mapTaskFromRealtimeRow(newRow)
  const existingIndex = list.findIndex((task) => task.id === mapped.id)

  if (eventType === 'INSERT') {
    if (existingIndex === -1) {
      return [mapped, ...list]
    }
    const existing = list[existingIndex]
    if (getTimeMs(mapped.updatedAt) < getTimeMs(existing.updatedAt)) {
      return list
    }
    return list.map((task, idx) => (idx === existingIndex ? mapped : task))
  }

  if (eventType === 'UPDATE') {
    if (existingIndex === -1) {
      return [mapped, ...list]
    }
    const existing = list[existingIndex]
    if (getTimeMs(mapped.updatedAt) < getTimeMs(existing.updatedAt)) {
      return list
    }
    return list.map((task, idx) => (idx === existingIndex ? mapped : task))
  }

  return list
}
