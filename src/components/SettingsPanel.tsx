import { useAppStore } from '../stores/appStore'
import styles from './SettingsPanel.module.css'

type Props = { onClose: () => void }

export function SettingsPanel({ onClose }: Props) {
  const showImportantNav = useAppStore((s) => s.settings.showImportantNav)
  const patchSettings = useAppStore((s) => s.patchSettings)

  const requestNotifications = async () => {
    if (typeof globalThis.Notification === 'undefined') {
      globalThis.alert?.('Notifications are not supported in this browser.')
      return
    }
    await globalThis.Notification.requestPermission()
  }

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <h2 id="settings-title" className={styles.title}>
          Settings
        </h2>
        <div className={styles.row}>
          <span className={styles.label}>Show Important in sidebar</span>
          <button
            type="button"
            className={styles.switch}
            onClick={() =>
              patchSettings({ showImportantNav: !showImportantNav })
            }
          >
            {showImportantNav ? 'On' : 'Off'}
          </button>
        </div>
        <div className={styles.row}>
          <span className={styles.label}>Reminders (browser)</span>
          <button
            type="button"
            className={styles.switch}
            onClick={requestNotifications}
          >
            Enable
          </button>
        </div>
        <p className={styles.label} style={{ marginTop: 0 }}>
          Reminders only fire while this tab is open. Grant permission for
          optional desktop notifications.
        </p>
        <div className={styles.actions}>
          <button type="button" className={styles.close} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
