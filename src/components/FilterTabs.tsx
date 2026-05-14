import type { Filter } from '../lib/todoTypes'
import { useTodoStore } from '../stores/todoStore'
import styles from './FilterTabs.module.css'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Done' },
]

export function FilterTabs() {
  const filter = useTodoStore((s) => s.filter)
  const setFilter = useTodoStore((s) => s.setFilter)

  return (
    <div className={styles.tablist} role="tablist" aria-label="Filter tasks">
      {FILTERS.map(({ id, label }) => {
        const active = filter === id
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            className={
              active ? `${styles.tab} ${styles.tabActive}` : styles.tab
            }
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
