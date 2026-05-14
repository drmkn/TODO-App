import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { useAppStore } from '../stores/appStore'
import styles from './QuickAdd.module.css'

export function QuickAdd() {
  const [value, setValue] = useState('')
  const add = useAppStore((s) => s.addTaskFromQuickAdd)
  const activeView = useAppStore((s) => s.activeView)

  const submit = () => {
    const t = value.trim()
    if (!t) return
    add(t)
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

  const ph =
    activeView.type === 'myDay'
      ? 'Add to My Day'
      : activeView.type === 'important'
        ? 'Add important task'
        : 'Add a task'

  return (
    <form className={styles.form} onSubmit={onSubmit} aria-label="Add a task">
      <input
        className={styles.input}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={ph}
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
