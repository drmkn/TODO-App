import { useState } from 'react'
import { useAppStore } from '../stores/appStore'
import styles from './AppLayout.module.css'
import { ListHeader } from './ListHeader'
import { QuickAdd } from './QuickAdd'
import { Sidebar } from './Sidebar'
import { TaskList } from './TaskList'
import { TaskDetailPanel } from './TaskDetailPanel'
import { ReminderScheduler } from './ReminderScheduler'
import { SettingsPanel } from './SettingsPanel'

export function AppLayout() {
  const searchQuery = useAppStore((s) => s.searchQuery)
  const setSearchQuery = useAppStore((s) => s.setSearchQuery)
  const showCompleted = useAppStore((s) => s.settings.showCompleted)
  const patchSettings = useAppStore((s) => s.patchSettings)
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <>
      <ReminderScheduler />
      <div className={styles.layout}>
        <Sidebar onOpenSettings={() => setSettingsOpen(true)} />
        <div className={styles.main}>
          <div className={styles.toolbar}>
            <input
              className={styles.search}
              type="search"
              placeholder="Search tasks and #tags"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search tasks"
            />
            <button
              type="button"
              className={
                showCompleted
                  ? `${styles.toggle} ${styles.toggleActive}`
                  : styles.toggle
              }
              onClick={() => patchSettings({ showCompleted: !showCompleted })}
            >
              Completed: {showCompleted ? 'On' : 'Off'}
            </button>
          </div>
          <ListHeader />
          <QuickAdd />
          <TaskList />
        </div>
      </div>
      <TaskDetailPanel />
      {settingsOpen ? (
        <SettingsPanel onClose={() => setSettingsOpen(false)} />
      ) : null}
    </>
  )
}
