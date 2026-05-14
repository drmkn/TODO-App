import { useState, type FormEvent } from 'react'
import { useAppStore } from '../stores/appStore'
import styles from './Sidebar.module.css'

type Props = { onOpenSettings: () => void }

export function Sidebar({ onOpenSettings }: Props) {
  const activeView = useAppStore((s) => s.activeView)
  const setActiveView = useAppStore((s) => s.setActiveView)
  const lists = useAppStore((s) => s.lists)
  const showImportantNav = useAppStore((s) => s.settings.showImportantNav)
  const addList = useAppStore((s) => s.addList)
  const [newName, setNewName] = useState('')

  const submitNewList = () => {
    addList(newName)
    setNewName('')
  }

  const onSubmitNew = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submitNewList()
  }

  const navClass = (active: boolean) =>
    active ? `${styles.navBtn} ${styles.navBtnActive}` : styles.navBtn

  return (
    <aside className={styles.sidebar} aria-label="Navigation">
      <button
        type="button"
        className={navClass(activeView.type === 'myDay')}
        onClick={() => setActiveView({ type: 'myDay' })}
      >
        <span aria-hidden>☀️</span> My Day
      </button>
      {showImportantNav ? (
        <button
          type="button"
          className={navClass(activeView.type === 'important')}
          onClick={() => setActiveView({ type: 'important' })}
        >
          <span aria-hidden>⭐</span> Important
        </button>
      ) : null}
      <div className={styles.listGroup}>Lists</div>
      {lists.map((list) => {
        const active =
          activeView.type === 'list' && activeView.listId === list.id
        return (
          <button
            key={list.id}
            type="button"
            className={navClass(active)}
            onClick={() => setActiveView({ type: 'list', listId: list.id })}
          >
            <span aria-hidden>{list.emoji ?? '📋'}</span>
            {list.name}
          </button>
        )
      })}
      <form className={styles.newListRow} onSubmit={onSubmitNew}>
        <input
          className={styles.newListInput}
          placeholder="New list"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          aria-label="New list name"
        />
        <button
          type="submit"
          className={styles.addListBtn}
          disabled={!newName.trim()}
        >
          Add
        </button>
      </form>
      <div className={styles.footer}>
        <button
          type="button"
          className={styles.settingsBtn}
          onClick={onOpenSettings}
        >
          Settings
        </button>
      </div>
    </aside>
  )
}
