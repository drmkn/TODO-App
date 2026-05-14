import type { AppState } from './appTypes'
import {
  migrateToTodos,
  migrateV1TodosToAppState,
  parsePersistedToAppState,
  type PersistedV2,
} from './migrate'
import { defaultAppState } from './taskLogic'
import { newTodoId } from './todoId'

export const STORAGE_KEY_V2 = 'todoapp_v2'
export const STORAGE_KEY_V1 = 'todoapp_v1'

let saveTimer: ReturnType<typeof setTimeout> | undefined
export const DEBOUNCE_MS = 300

export function persistedShapeFromState(state: AppState): PersistedV2 {
  return {
    version: 2,
    lists: state.lists,
    tasks: state.tasks,
    settings: state.settings,
    activeView: state.activeView,
    lastListForQuickAdd: state.lastListForQuickAdd,
  }
}

export function loadAppStateFromStorage(): AppState {
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY_V2)
    if (rawV2) {
      const parsed: unknown = JSON.parse(rawV2)
      const state = parsePersistedToAppState(parsed)
      if (state) return state
    }
    const rawV1 = localStorage.getItem(STORAGE_KEY_V1)
    if (rawV1) {
      const parsed: unknown = JSON.parse(rawV1)
      const todos = migrateToTodos(parsed)
      if (todos !== null) {
        const state = migrateV1TodosToAppState(todos)
        saveAppStateImmediate(state)
        localStorage.removeItem(STORAGE_KEY_V1)
        return state
      }
    }
  } catch {
    /* fall through */
  }
  const listId = newTodoId()
  const base = defaultAppState(listId)
  return {
    lists: base.lists,
    tasks: [],
    settings: base.settings,
    activeView: base.activeView,
    selectedTaskId: null,
    searchQuery: '',
    focusedTaskId: null,
    lastListForQuickAdd: base.lastListForQuickAdd,
  }
}

export function saveAppStateImmediate(state: AppState): void {
  const payload = persistedShapeFromState(state)
  localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(payload))
}

export function scheduleSaveAppState(state: AppState): void {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    saveAppStateImmediate(state)
    saveTimer = undefined
  }, DEBOUNCE_MS)
}

export function exportAppJson(state: AppState): string {
  return JSON.stringify(persistedShapeFromState(state), null, 2)
}

export function importAppStateFromJsonText(text: string): AppState | null {
  try {
    const parsed: unknown = JSON.parse(text)
    return parsePersistedToAppState(parsed)
  } catch {
    return null
  }
}

/** @deprecated tests — use STORAGE_KEY_V2 */
export const STORAGE_KEY = STORAGE_KEY_V2
