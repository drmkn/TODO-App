import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  DEBOUNCE_MS,
  exportTodosJson,
  importTodosFromJsonText,
  loadTodosFromStorage,
  saveTodosImmediate,
  scheduleSaveTodos,
  STORAGE_KEY,
} from './storage'
import type { Todo } from './todoTypes'

const todo: Todo = {
  id: 'x',
  title: 't',
  completed: false,
  createdAt: 1,
}

describe('storage', () => {
  afterEach(() => {
    localStorage.clear()
    vi.useRealTimers()
  })

  it('save and load round-trip', () => {
    saveTodosImmediate([todo])
    expect(loadTodosFromStorage()).toEqual([todo])
    const raw = localStorage.getItem(STORAGE_KEY)
    expect(raw).toBeTruthy()
    expect(JSON.parse(raw!)).toMatchObject({ version: 1 })
  })

  it('exportTodosJson is parseable', () => {
    const text = exportTodosJson([todo])
    expect(importTodosFromJsonText(text)).toEqual([todo])
  })

  it('import rejects invalid json', () => {
    expect(importTodosFromJsonText('not json')).toBeNull()
  })

  it('scheduleSaveTodos debounces writes', () => {
    vi.useFakeTimers()
    scheduleSaveTodos([todo])
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    vi.advanceTimersByTime(DEBOUNCE_MS)
    expect(loadTodosFromStorage()).toEqual([todo])
  })
})
