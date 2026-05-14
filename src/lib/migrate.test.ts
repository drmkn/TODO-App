import { describe, expect, it } from 'vitest'
import { migrateToTodos, parsePersistedToAppState } from './migrate'
import type { Todo } from './todoTypes'

const sample: Todo = {
  id: '1',
  title: 'a',
  completed: false,
  createdAt: 1,
}

describe('migrateToTodos', () => {
  it('returns todos from v1 envelope', () => {
    expect(migrateToTodos({ version: 1, todos: [sample] })).toEqual([sample])
  })

  it('accepts bare array', () => {
    expect(migrateToTodos([sample])).toEqual([sample])
  })

  it('filters invalid items in array', () => {
    expect(migrateToTodos([sample, { id: 2 }, null, 'x'])).toEqual([sample])
  })

  it('returns null for unknown shape', () => {
    expect(migrateToTodos({ version: 2 })).toBeNull()
    expect(migrateToTodos({ version: 1, todos: 'nope' })).toBeNull()
  })

  it('returns empty array for empty valid array', () => {
    expect(migrateToTodos([])).toEqual([])
  })
})

describe('parsePersistedToAppState', () => {
  it('parses v2 envelope', () => {
    const state = parsePersistedToAppState({
      version: 2,
      lists: [{ id: 'L', name: 'Tasks' }],
      tasks: [
        {
          id: 't',
          title: 'a',
          completed: false,
          createdAt: 1,
          listId: 'L',
          important: false,
          myDayPinDate: null,
          dueDate: null,
          reminderAt: null,
          recurrence: null,
          steps: [],
          tags: [],
        },
      ],
      settings: { showImportantNav: true, showCompleted: true },
    })
    expect(state?.tasks).toHaveLength(1)
    expect(state?.lists[0].id).toBe('L')
  })
})
