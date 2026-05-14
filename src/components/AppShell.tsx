import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEventHandler,
  type CSSProperties,
  type ReactNode,
} from 'react'
import {
  applyResolvedTheme,
  getStoredThemePref,
  resolveTheme,
  setStoredThemePref,
  type ThemePref,
} from '../lib/theme'
import { accentColorsForKey } from '../lib/listAccents'
import { useAppStore } from '../stores/appStore'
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
  const exportJson = useAppStore((s) => s.exportJson)
  const importJson = useAppStore((s) => s.importJson)
  const activeView = useAppStore((s) => s.activeView)
  const lists = useAppStore((s) => s.lists)

  const title = useMemo(() => {
    if (activeView.type === 'myDay') return 'My Day'
    if (activeView.type === 'important') return 'Important'
    const list = lists.find((l) => l.id === activeView.listId)
    return list ? `${list.emoji ? `${list.emoji} ` : ''}${list.name}` : 'Tasks'
  }, [activeView, lists])

  const accentStyle = useMemo((): CSSProperties | undefined => {
    if (activeView.type !== 'list') return undefined
    const list = lists.find((l) => l.id === activeView.listId)
    const c = accentColorsForKey(list?.accentKey)
    if (!c) return undefined
    return {
      ['--accent' as string]: c.accent,
      ['--accent-hover' as string]: c.accentHover,
      ['--accent-pressed' as string]: c.accentPressed,
      ['--focus-ring' as string]: c.focusRing,
    }
  }, [activeView, lists])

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
    const blob = new Blob([exportJson()], {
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

  const onImportFile: ChangeEventHandler<HTMLInputElement> = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : ''
      const ok = window.confirm(
        'Replace all lists and tasks with the imported data?',
      )
      if (!ok) return
      if (!importJson(text)) {
        window.alert('That file could not be read as a valid export.')
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className={styles.shell} style={accentStyle}>
      <header className={styles.titleBar}>
        <div className={styles.controls} aria-hidden="true">
          <span className={styles.dot} />
          <span className={styles.dot} />
          <span className={styles.dot} />
        </div>
        <div className={styles.title}>{title}</div>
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
            aria-label="Import app data from JSON file"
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
