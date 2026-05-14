import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { useTodoStore } from '../stores/todoStore'
import styles from './QuickAdd.module.css'

export function QuickAdd() {
  const [value, setValue] = useState('')
  const addTodo = useTodoStore((s) => s.addTodo)

  const submit = () => {
    const t = value.trim()
    if (!t) return
    addTodo(t)
    setValue('')
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    submit()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      submit()
    }
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} aria-label="Add a task">
      <input
        className={styles.input}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Add a task"
        aria-label="New task title"
        autoComplete="off"
        maxLength={500}
      />
      <button type="submit" className={styles.submit} disabled={!value.trim()}>
        Add
      </button>
    </form>
  )
}
