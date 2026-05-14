import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from 'react'
import type { Todo } from '../lib/todoTypes'
import { useTodoStore } from '../stores/todoStore'
import styles from './TodoRow.module.css'

type Props = { todo: Todo }

export function TodoRow({ todo }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(todo.title)
  const inputRef = useRef<HTMLInputElement>(null)
  const toggleTodo = useTodoStore((s) => s.toggleTodo)
  const deleteTodo = useTodoStore((s) => s.deleteTodo)
  const updateTodoTitle = useTodoStore((s) => s.updateTodoTitle)
  const focusedId = useTodoStore((s) => s.focusedId)
  const setFocusedId = useTodoStore((s) => s.setFocusedId)

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [editing])

  const commit = () => {
    const t = draft.trim()
    if (!t) {
      setDraft(todo.title)
      setEditing(false)
      return
    }
    updateTodoTitle(todo.id, t)
    setEditing(false)
  }

  const cancel = () => {
    setDraft(todo.title)
    setEditing(false)
  }

  const onKeyDownRow = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (editing) return
      e.preventDefault()
      deleteTodo(todo.id)
    }
  }

  const onKeyDownInput = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      commit()
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      cancel()
    }
  }

  const selected = focusedId === todo.id

  return (
    <div
      className={`${styles.row} ${selected ? styles.rowSelected : ''}`}
      tabIndex={0}
      onKeyDown={onKeyDownRow}
      onFocus={() => setFocusedId(todo.id)}
      onBlur={(e) => {
        const next = e.relatedTarget as Node | null
        if (!e.currentTarget.contains(next)) {
          const { focusedId: fid, setFocusedId: setF } = useTodoStore.getState()
          if (fid === todo.id) setF(null)
        }
      }}
    >
      <input
        className={styles.checkbox}
        type="checkbox"
        checked={todo.completed}
        onChange={() => toggleTodo(todo.id)}
        aria-label={todo.completed ? 'Mark as not done' : 'Mark as done'}
      />
      {editing ? (
        <input
          ref={inputRef}
          className={styles.editInput}
          value={draft}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setDraft(e.target.value)
          }
          onKeyDown={onKeyDownInput}
          onBlur={() => commit()}
          aria-label="Edit task title"
          maxLength={500}
        />
      ) : (
        <button
          type="button"
          className={todo.completed ? styles.titleBtnDone : styles.titleBtn}
          onDoubleClick={() => {
            setDraft(todo.title)
            setEditing(true)
          }}
        >
          {todo.title}
        </button>
      )}
      <button
        type="button"
        className={styles.delete}
        onClick={() => deleteTodo(todo.id)}
        aria-label={`Delete ${todo.title}`}
      >
        Delete
      </button>
    </div>
  )
}
