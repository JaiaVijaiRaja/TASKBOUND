import { useCallback, useMemo, useState } from 'react'
import { APP_CONFIG } from '../constants/app.js'
import { taskService } from '../features/tasks/taskService.js'
import { AppContext } from './appContext.js'

/**
 * Root application context provider holding global config, in-memory profile/pet state,
 * and centralized task state synchronized via taskService.
 */
export function AppProvider({ children }) {
  const [displayName, setDisplayName] = useState('')
  const [activePet, setActivePet] = useState(null)

  const [{ tasks: initialTasks, error: initialTaskError }] = useState(() =>
    taskService.getTasks(),
  )
  const [tasks, setTasks] = useState(initialTasks)
  const [taskError, setTaskError] = useState(initialTaskError)

  const createTask = useCallback((payload) => {
    setTasks((prev) => {
      const result = taskService.createTask(prev, payload)
      setTaskError(result.error)
      return result.tasks
    })
  }, [])

  const updateTask = useCallback((taskId, payload) => {
    setTasks((prev) => {
      const result = taskService.updateTask(prev, taskId, payload)
      setTaskError(result.error)
      return result.tasks
    })
  }, [])

  const deleteTask = useCallback((taskId) => {
    setTasks((prev) => {
      const result = taskService.deleteTask(prev, taskId)
      setTaskError(result.error)
      return result.tasks
    })
  }, [])

  const toggleTaskStatus = useCallback((taskId) => {
    setTasks((prev) => {
      const result = taskService.toggleTaskStatus(prev, taskId)
      setTaskError(result.error)
      return result.tasks
    })
  }, [])

  const value = useMemo(
    () => ({
      appName: APP_CONFIG.name,
      version: APP_CONFIG.version,
      displayName,
      setDisplayName,
      activePet,
      setActivePet,
      tasks,
      taskError,
      createTask,
      updateTask,
      deleteTask,
      toggleTaskStatus,
    }),
    [
      displayName,
      activePet,
      tasks,
      taskError,
      createTask,
      updateTask,
      deleteTask,
      toggleTaskStatus,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
