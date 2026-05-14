import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  DEBOUNCE_MS,
  exportAppJson,
  importAppStateFromJsonText,
  loadAppStateFromStorage,
  saveAppStateImmediate,
  scheduleSaveAppState,
  STORAGE_KEY_V2,
} from './storage'
import { defaultAppState } from './taskLogic'
import { newTodoId } from './todoId'
import type { Task } from './appTypes'

function minimalState(): ReturnType<typeof loadAppStateFromStorage> {
  const listId = newTodoId()
  const base = defaultAppState(listId)
  const task: Task = {
    id: 'task-1',
    title: 't',
    completed: false,
    createdAt: 1,
    listId,
    important: false,
    myDayPinDate: null,
    dueDate: null,
    reminderAt: null,
    recurrence: null,
    steps: [],
    tags: [],
  }
  return {
    lists: base.lists,
    tasks: [task],
    settings: base.settings,
    activeView: base.activeView,
    selectedTaskId: null,
    searchQuery: '',
    focusedTaskId: null,
    lastListForQuickAdd: base.lastListForQuickAdd,
  }
}

describe('storage v2', () => {
  afterEach(() => {
    localStorage.clear()
    vi.useRealTimers()
  })

  it('save and load round-trip', () => {
    const state = minimalState()
    saveAppStateImmediate(state)
    const raw = localStorage.getItem(STORAGE_KEY_V2)
    expect(raw).toBeTruthy()
    expect(JSON.parse(raw!)).toMatchObject({ version: 2 })
    const loaded = loadAppStateFromStorage()
    expect(loaded.tasks).toEqual(state.tasks)
    expect(loaded.lists[0].id).toEqual(state.lists[0].id)
  })

  it('exportAppJson is parseable', () => {
    const state = minimalState()
    const text = exportAppJson(state)
    expect(importAppStateFromJsonText(text)?.tasks).toEqual(state.tasks)
  })

  it('import rejects invalid json', () => {
    expect(importAppStateFromJsonText('not json')).toBeNull()
  })

  it('scheduleSaveAppState debounces writes', () => {
    vi.useFakeTimers()
    const state = minimalState()
    scheduleSaveAppState(state)
    expect(localStorage.getItem(STORAGE_KEY_V2)).toBeNull()
    vi.advanceTimersByTime(DEBOUNCE_MS)
    expect(loadAppStateFromStorage().tasks).toEqual(state.tasks)
  })
})
