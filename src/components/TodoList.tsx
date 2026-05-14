import { useMemo } from 'react'
import { filterTodos } from '../lib/todoLogic'
import { useTodoStore } from '../stores/todoStore'
import { TodoRow } from './TodoRow'
import styles from './TodoList.module.css'

export function TodoList() {
  const todos = useTodoStore((s) => s.todos)
  const filter = useTodoStore((s) => s.filter)

  const visible = useMemo(() => filterTodos(todos, filter), [todos, filter])

  if (todos.length === 0) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>Nothing here yet</p>
        <p className={styles.emptyHint}>
          Add a task above. Your list stays on this device until you export it.
        </p>
      </div>
    )
  }

  if (visible.length === 0) {
    const hint =
      filter === 'active'
        ? 'You do not have any active tasks. Nice work, or try another filter.'
        : 'No completed tasks yet. Finish something, then come back here.'

    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>No tasks match this filter</p>
        <p className={styles.emptyHint}>{hint}</p>
      </div>
    )
  }

  return (
    <ul className={styles.list} aria-label="Tasks">
      {visible.map((todo) => (
        <li key={todo.id} className={styles.item}>
          <TodoRow todo={todo} />
        </li>
      ))}
    </ul>
  )
}
