import { describe, expect, it } from 'vitest'
import {
  applyRecurrenceOnComplete,
  selectVisibleTasks,
  tasksForActiveView,
} from './taskLogic'
import type { Task } from './appTypes'

const baseTask = (over: Partial<Task>): Task => ({
  id: '1',
  title: 'x',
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
  ...over,
})

describe('tasksForActiveView', () => {
  it('filters My Day by pin date', () => {
    const tasks = [
      baseTask({ id: 'a', myDayPinDate: '2026-05-14' }),
      baseTask({ id: 'b', myDayPinDate: '2026-05-13' }),
    ]
    expect(
      tasksForActiveView(tasks, { type: 'myDay' }, '2026-05-14'),
    ).toHaveLength(1)
  })

  it('filters important', () => {
    const tasks = [
      baseTask({ id: 'a', important: true }),
      baseTask({ id: 'b' }),
    ]
    expect(
      tasksForActiveView(tasks, { type: 'important' }, '2026-05-14'),
    ).toHaveLength(1)
  })
})

describe('selectVisibleTasks', () => {
  it('hides completed when setting off', () => {
    const tasks = [
      baseTask({ id: 'a', completed: true }),
      baseTask({ id: 'b' }),
    ]
    const out = selectVisibleTasks({
      tasks,
      activeView: { type: 'list', listId: 'L' },
      settings: { showImportantNav: true, showCompleted: false },
      searchQuery: '',
    })
    expect(out.map((t) => t.id)).toEqual(['b'])
  })
})

describe('applyRecurrenceOnComplete', () => {
  it('completion-based sets next due from today key', () => {
    const t = baseTask({
      recurrence: { intervalDays: 10, basedOn: 'completion' },
    })
    const next = applyRecurrenceOnComplete(t, '2026-05-14')
    expect(next?.completed).toBe(false)
    expect(next?.dueDate).toBe('2026-05-24')
  })
})
