import { useEffect, useRef } from 'react'
import { useAppStore } from '../stores/appStore'

const TICK_MS = 15_000

export function ReminderScheduler() {
  const tasks = useAppStore((s) => s.tasks)
  const setReminderAt = useAppStore((s) => s.setTaskReminderAt)
  const fired = useRef<Set<string>>(new Set())

  useEffect(() => {
    const tick = () => {
      const now = Date.now()
      for (const t of tasks) {
        if (t.completed || !t.reminderAt) continue
        if (t.reminderAt > now) continue
        const key = `${t.id}:${t.reminderAt}`
        if (fired.current.has(key)) continue
        fired.current.add(key)
        const body = t.title
        if ('Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification('Reminder', { body })
          } catch {
            /* ignore */
          }
        } else {
          window.alert(`Reminder: ${body}`)
        }
        setReminderAt(t.id, null)
      }
    }
    tick()
    const id = window.setInterval(tick, TICK_MS)
    return () => window.clearInterval(id)
  }, [tasks, setReminderAt])

  return null
}
