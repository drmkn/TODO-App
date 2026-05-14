import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  applyResolvedTheme,
  getStoredThemePref,
  resolveTheme,
  setStoredThemePref,
  type ThemePref,
} from '../lib/theme'
import { exportTodosJson, importTodosFromJsonText } from '../lib/storage'
import { useTodoStore } from '../stores/todoStore'
import styles from './AppShell.module.css'

type Props = { children: ReactNode }

function nextThemePref(current: ThemePref): ThemePref {
  if (current === 'light') return 'dark'
  if (current === 'dark') return 'system'
  return 'light'
}

function labelForTheme(pref: ThemePref): string {
  if (pref === 'light') return 'Theme: Light'
  if (pref === 'dark') return 'Theme: Dark'
  return 'Theme: System'
}

export function AppShell({ children }: Props) {
  const [themePref, setThemePref] = useState<ThemePref>(getStoredThemePref)
  const fileRef = useRef<HTMLInputElement>(null)
  const todos = useTodoStore((s) => s.todos)
  const importTodos = useTodoStore((s) => s.importTodos)

  const syncDom = useCallback((pref: ThemePref) => {
    applyResolvedTheme(resolveTheme(pref))
  }, [])

  useEffect(() => {
    syncDom(themePref)
  }, [themePref, syncDom])

  useEffect(() => {
    if (themePref !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => syncDom('system')
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [themePref, syncDom])

  const cycleTheme = () => {
    const next = nextThemePref(themePref)
    setStoredThemePref(next)
    setThemePref(next)
  }

  const onExport = () => {
    const blob = new Blob([exportTodosJson(todos)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'todo-export.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const onPickImport = () => fileRef.current?.click()

  const onImportFile: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : ''
      const parsed = importTodosFromJsonText(text)
      if (!parsed) {
        window.alert('That file could not be read as a valid todo export.')
        return
      }
      const ok = window.confirm(
        'Replace all current tasks with the imported list?',
      )
      if (!ok) return
      importTodos(parsed)
    }
    reader.readAsText(file)
  }

  return (
    <div className={styles.shell}>
      <header className={styles.titleBar}>
        <div className={styles.controls} aria-hidden="true">
          <span className={styles.dot} />
          <span className={styles.dot} />
          <span className={styles.dot} />
        </div>
        <div className={styles.title}>Tasks</div>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onExport}
            title="Export JSON"
          >
            Export
          </button>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onPickImport}
            title="Import JSON"
          >
            Import
          </button>
          <input
            ref={fileRef}
            className={styles.hiddenInput}
            type="file"
            accept="application/json,.json"
            aria-label="Import todos from JSON file"
            onChange={onImportFile}
          />
          <button
            type="button"
            className={styles.iconBtn}
            onClick={cycleTheme}
            title={labelForTheme(themePref)}
          >
            {labelForTheme(themePref)}
          </button>
        </div>
      </header>
      <div className={styles.body}>{children}</div>
    </div>
  )
}
