import { useMemo } from 'react'
import { localDateKey } from '../lib/dateKey'
import { selectVisibleTasks, tasksForActiveView } from '../lib/taskLogic'
import { useAppStore } from '../stores/appStore'
import { TaskRow } from './TaskRow'
import styles from './TodoList.module.css'

export function TaskList() {
  const tasks = useAppStore((s) => s.tasks)
  const activeView = useAppStore((s) => s.activeView)
  const settings = useAppStore((s) => s.settings)
  const searchQuery = useAppStore((s) => s.searchQuery)

  const visible = useMemo(
    () =>
      selectVisibleTasks({
        tasks,
        activeView,
        settings,
        searchQuery,
      }),
    [tasks, activeView, settings, searchQuery],
  )

  const inViewBeforeFilter = useMemo(
    () => tasksForActiveView(tasks, activeView, localDateKey()),
    [tasks, activeView],
  )

  if (tasks.length === 0) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>Nothing here yet</p>
        <p className={styles.emptyHint}>
          Add a task above. Data stays on this device until you export it.
        </p>
      </div>
    )
  }

  if (visible.length === 0) {
    const hint =
      inViewBeforeFilter.length === 0
        ? 'Nothing in this view yet. Pin tasks to My Day or add tasks to this list.'
        : 'Try turning on completed tasks or clear your search.'

    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>No tasks to show</p>
        <p className={styles.emptyHint}>{hint}</p>
      </div>
    )
  }

  return (
    <ul className={styles.list} aria-label="Tasks">
      {visible.map((task) => (
        <li key={task.id} className={styles.item}>
          <TaskRow task={task} />
        </li>
      ))}
    </ul>
  )
}
