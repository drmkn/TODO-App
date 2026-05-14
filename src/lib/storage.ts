import type { Todo } from './todoTypes'
import { migrateToTodos } from './migrate'

export const STORAGE_KEY = 'todoapp_v1'

export type PersistedV1 = {
  version: 1
  todos: Todo[]
}

let saveTimer: ReturnType<typeof setTimeout> | undefined
const DEBOUNCE_MS = 300

export function loadTodosFromStorage(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    const migrated = migrateToTodos(parsed)
    return migrated ?? []
  } catch {
    return []
  }
}

export function saveTodosImmediate(todos: Todo[]): void {
  const payload: PersistedV1 = { version: 1, todos }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
}

export function scheduleSaveTodos(todos: Todo[]): void {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    saveTodosImmediate(todos)
    saveTimer = undefined
  }, DEBOUNCE_MS)
}

export function exportTodosJson(todos: Todo[]): string {
  const payload: PersistedV1 = { version: 1, todos }
  return JSON.stringify(payload, null, 2)
}

export function importTodosFromJsonText(text: string): Todo[] | null {
  try {
    const parsed: unknown = JSON.parse(text)
    return migrateToTodos(parsed)
  } catch {
    return null
  }
}

export { DEBOUNCE_MS }
