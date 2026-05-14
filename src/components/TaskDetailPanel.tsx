import { useEffect, useMemo, useState, type MouseEvent } from 'react'
import { localNowKey } from '../lib/taskLogic'
import {
  datetimeLocalValueToMs,
  msToDatetimeLocalValue,
} from '../lib/datetimeLocal'
import { useAppStore } from '../stores/appStore'
import styles from './TaskDetailPanel.module.css'

export function TaskDetailPanel() {
  const selectedTaskId = useAppStore((s) => s.selectedTaskId)
  const setSelectedTaskId = useAppStore((s) => s.setSelectedTaskId)
  const tasks = useAppStore((s) => s.tasks)
  const lists = useAppStore((s) => s.lists)
  const updateTitle = useAppStore((s) => s.updateTaskTitle)
  const toggleImportant = useAppStore((s) => s.toggleTaskImportant)
  const setMyDay = useAppStore((s) => s.setTaskMyDayPinned)
  const moveTask = useAppStore((s) => s.moveTaskToList)
  const setDue = useAppStore((s) => s.setTaskDueDate)
  const setReminder = useAppStore((s) => s.setTaskReminderAt)
  const setRecurrence = useAppStore((s) => s.setTaskRecurrence)
  const addStep = useAppStore((s) => s.addTaskStep)
  const updateStepTitle = useAppStore((s) => s.updateTaskStepTitle)
  const toggleStep = useAppStore((s) => s.toggleTaskStep)
  const deleteStep = useAppStore((s) => s.deleteTaskStep)
  const deleteTask = useAppStore((s) => s.deleteTask)

  const task = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) ?? null,
    [tasks, selectedTaskId],
  )

  const [stepDraft, setStepDraft] = useState('')

  useEffect(() => {
    if (!selectedTaskId) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedTaskId(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedTaskId, setSelectedTaskId])

  if (!selectedTaskId || !task) return null

  const today = localNowKey()
  const pinnedToday = task.myDayPinDate === today

  const onBackdrop = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) setSelectedTaskId(null)
  }

  return (
    <div className={styles.overlay} onClick={onBackdrop}>
      <div
        className={styles.panel}
        role="dialog"
        aria-label="Task details"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.head}>
          <input
            className={styles.titleInput}
            value={task.title}
            onChange={(e) => updateTitle(task.id, e.target.value)}
            aria-label="Task title"
          />
          <button
            type="button"
            className={styles.close}
            onClick={() => setSelectedTaskId(null)}
          >
            Close
          </button>
        </div>
        <div className={styles.body}>
          <div className={styles.rowBtns}>
            <button
              type="button"
              className={`${styles.chip} ${task.important ? styles.chipOn : ''}`}
              onClick={() => toggleImportant(task.id)}
            >
              Important
            </button>
            <button
              type="button"
              className={`${styles.chip} ${pinnedToday ? styles.chipOn : ''}`}
              onClick={() => setMyDay(task.id, !pinnedToday)}
            >
              My Day
            </button>
          </div>

          <label className={styles.field}>
            <span className={styles.fieldLabel}>List</span>
            <select
              className={styles.select}
              value={task.listId}
              onChange={(e) => moveTask(task.id, e.target.value)}
            >
              {lists.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.emoji ? `${l.emoji} ` : ''}
                  {l.name}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.field}>
            <span className={styles.fieldLabel}>Due date</span>
            <input
              className={styles.input}
              type="date"
              value={task.dueDate ?? ''}
              onChange={(e) => setDue(task.id, e.target.value || null)}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.fieldLabel}>Reminder</span>
            <input
              className={styles.input}
              type="datetime-local"
              value={msToDatetimeLocalValue(task.reminderAt)}
              onChange={(e) =>
                setReminder(task.id, datetimeLocalValueToMs(e.target.value))
              }
            />
          </label>

          <div className={styles.field}>
            <span className={styles.fieldLabel}>Repeat</span>
            <div className={styles.rowBtns}>
              <input
                className={styles.input}
                type="number"
                min={1}
                style={{ width: 72 }}
                value={task.recurrence?.intervalDays ?? ''}
                placeholder="Days"
                aria-label="Repeat every N days"
                onChange={(e) => {
                  const raw = e.target.value
                  if (raw === '') {
                    setRecurrence(task.id, null)
                    return
                  }
                  const n = Number(raw)
                  if (!Number.isFinite(n) || n < 1) {
                    setRecurrence(task.id, null)
                    return
                  }
                  setRecurrence(task.id, {
                    intervalDays: Math.floor(n),
                    basedOn: task.recurrence?.basedOn ?? 'completion',
                  })
                }}
              />
              <select
                className={styles.select}
                style={{ flex: 1 }}
                value={task.recurrence?.basedOn ?? 'completion'}
                disabled={!task.recurrence}
                onChange={(e) => {
                  if (!task.recurrence) return
                  setRecurrence(task.id, {
                    ...task.recurrence,
                    basedOn: e.target.value === 'due' ? 'due' : 'completion',
                  })
                }}
              >
                <option value="completion">After completion</option>
                <option value="due">Based on due date</option>
              </select>
              <button
                type="button"
                className={styles.chip}
                onClick={() => setRecurrence(task.id, null)}
              >
                Clear
              </button>
            </div>
          </div>

          <div className={styles.field}>
            <span className={styles.fieldLabel}>Steps</span>
            <div className={styles.steps}>
              {task.steps.map((st) => (
                <div key={st.id} className={styles.stepRow}>
                  <input
                    type="checkbox"
                    checked={st.done}
                    onChange={() => toggleStep(task.id, st.id)}
                    aria-label={`Done: ${st.title}`}
                  />
                  <input
                    className={styles.stepTitle}
                    value={st.title}
                    onChange={(e) =>
                      updateStepTitle(task.id, st.id, e.target.value)
                    }
                  />
                  <button
                    type="button"
                    className={styles.chip}
                    onClick={() => deleteStep(task.id, st.id)}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className={styles.stepRow}>
                <input
                  className={styles.stepTitle}
                  placeholder="New step"
                  value={stepDraft}
                  onChange={(e) => setStepDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addStep(task.id, stepDraft)
                      setStepDraft('')
                    }
                  }}
                />
                <button
                  type="button"
                  className={styles.chip}
                  onClick={() => {
                    addStep(task.id, stepDraft)
                    setStepDraft('')
                  }}
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          <div className={styles.field}>
            <span className={styles.fieldLabel}>Tags</span>
            <p className={styles.tags}>
              {task.tags.length
                ? task.tags.map((t) => `#${t}`).join(' ')
                : 'Add hashtags in the title (e.g. #learn) to tag this task.'}
            </p>
          </div>

          <button
            type="button"
            className={styles.danger}
            onClick={() => {
              deleteTask(task.id)
              setSelectedTaskId(null)
            }}
          >
            Delete task
          </button>
        </div>
      </div>
    </div>
  )
}
