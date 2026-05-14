import { useAppStore } from '../stores/appStore'
import { ACCENT_KEYS } from '../lib/appTypes'
import styles from './ListHeader.module.css'

export function ListHeader() {
  const activeView = useAppStore((s) => s.activeView)
  const lists = useAppStore((s) => s.lists)
  const updateList = useAppStore((s) => s.updateList)
  const deleteList = useAppStore((s) => s.deleteList)

  if (activeView.type !== 'list') return null

  const list = lists.find((l) => l.id === activeView.listId)
  if (!list) return null

  const canDelete = lists.length > 1

  return (
    <div className={styles.wrap}>
      <input
        className={styles.emoji}
        value={list.emoji ?? ''}
        onChange={(e) => updateList(list.id, { emoji: e.target.value })}
        aria-label="List emoji"
        maxLength={8}
      />
      <input
        className={styles.name}
        value={list.name}
        onChange={(e) => updateList(list.id, { name: e.target.value })}
        aria-label="List name"
      />
      <select
        className={styles.accent}
        value={list.accentKey ?? 'default'}
        onChange={(e) => updateList(list.id, { accentKey: e.target.value })}
        aria-label="List accent color"
      >
        {ACCENT_KEYS.map((k) => (
          <option key={k} value={k}>
            {k}
          </option>
        ))}
      </select>
      {canDelete ? (
        <button
          type="button"
          className={styles.delete}
          onClick={() => {
            if (
              window.confirm('Delete this list? Tasks move to another list.')
            ) {
              deleteList(list.id)
            }
          }}
        >
          Delete list
        </button>
      ) : null}
    </div>
  )
}
