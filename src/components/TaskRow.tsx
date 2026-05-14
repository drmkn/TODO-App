import { type KeyboardEvent, type MouseEvent } from 'react'
import type { Task } from '../lib/appTypes'
import { useAppStore } from '../stores/appStore'
import styles from './TaskRow.module.css'

type Props = { task: Task }

export function TaskRow({ task }: Props) {
  const toggleTaskComplete = useAppStore((s) => s.toggleTaskComplete)
  const deleteTask = useAppStore((s) => s.deleteTask)
  const toggleImportant = useAppStore((s) => s.toggleTaskImportant)
  const setSelectedTaskId = useAppStore((s) => s.setSelectedTaskId)
  const focusedTaskId = useAppStore((s) => s.focusedTaskId)
  const setFocusedTaskId = useAppStore((s) => s.setFocusedTaskId)

  const stepsDone = task.steps.filter((s) => s.done).length
  const stepsTotal = task.steps.length
  const stepsLabel = stepsTotal > 0 ? `${stepsDone}/${stepsTotal} steps` : null

  const onKeyDownRow = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault()
      deleteTask(task.id)
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      setSelectedTaskId(task.id)
    }
  }

  const openRow = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest('button,input')) return
    setSelectedTaskId(task.id)
  }

  const selected = focusedTaskId === task.id

  return (
    <div
      className={`${styles.row} ${selected ? styles.rowSelected : ''}`}
      tabIndex={0}
      role="button"
      onClick={openRow}
      onKeyDown={onKeyDownRow}
      onFocus={() => setFocusedTaskId(task.id)}
      onBlur={(e) => {
        const next = e.relatedTarget as Node | null
        if (!e.currentTarget.contains(next)) {
          const { focusedTaskId: fid, setFocusedTaskId: setF } =
            useAppStore.getState()
          if (fid === task.id) setF(null)
        }
      }}
    >
      <input
        className={styles.checkbox}
        type="checkbox"
        checked={task.completed}
        onChange={(e) => {
          e.stopPropagation()
          toggleTaskComplete(task.id)
        }}
        onClick={(e) => e.stopPropagation()}
        aria-label={task.completed ? 'Mark as not done' : 'Mark as done'}
      />
      <div className={styles.mid}>
        <span className={task.completed ? styles.titleDone : styles.title}>
          {task.title}
        </span>
        <span className={styles.meta}>
          {[
            task.tags
              .slice(0, 3)
              .map((t) => `#${t}`)
              .join(' '),
            stepsLabel,
          ]
            .filter(Boolean)
            .join(' · ')}
        </span>
      </div>
      {task.dueDate ? (
        <span className={styles.badge} aria-label="Due date">
          {task.dueDate}
        </span>
      ) : (
        <span />
      )}
      <button
        type="button"
        className={`${styles.star} ${task.important ? styles.starOn : ''}`}
        title="Important"
        onClick={(e) => {
          e.stopPropagation()
          toggleImportant(task.id)
        }}
      >
        ★
      </button>
      <button
        type="button"
        className={styles.delete}
        onClick={(e) => {
          e.stopPropagation()
          deleteTask(task.id)
        }}
        aria-label={`Delete ${task.title}`}
      >
        Delete
      </button>
    </div>
  )
}
