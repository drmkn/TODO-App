import type {
  ActiveView,
  AppSettings,
  AppState,
  Task,
  TaskList,
  TaskStep,
} from './appTypes'
import type { Todo } from './todoTypes'
import { defaultAppState } from './taskLogic'
import { newTodoId } from './todoId'

export type PersistedV1 = {
  version: 1
  todos: Todo[]
}

export type PersistedV2 = {
  version: 2
  lists: TaskList[]
  tasks: Task[]
  settings: AppSettings
  activeView?: ActiveView
  lastListForQuickAdd?: string
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function isTodo(v: unknown): v is Todo {
  if (!isRecord(v)) return false
  return (
    typeof v.id === 'string' &&
    typeof v.title === 'string' &&
    typeof v.completed === 'boolean' &&
    typeof v.createdAt === 'number'
  )
}

function isTaskStep(v: unknown): v is TaskStep {
  if (!isRecord(v)) return false
  return (
    typeof v.id === 'string' &&
    typeof v.title === 'string' &&
    typeof v.done === 'boolean'
  )
}

function isRecurrence(v: unknown): v is NonNullable<Task['recurrence']> {
  if (!isRecord(v)) return false
  return (
    typeof v.intervalDays === 'number' &&
    v.intervalDays >= 1 &&
    (v.basedOn === 'completion' || v.basedOn === 'due')
  )
}

function isTask(v: unknown): v is Task {
  if (!isRecord(v)) return false
  if (
    typeof v.id !== 'string' ||
    typeof v.title !== 'string' ||
    typeof v.completed !== 'boolean' ||
    typeof v.createdAt !== 'number'
  ) {
    return false
  }
  const listId = v.listId
  const important = v.important
  const myDayPinDate = v.myDayPinDate
  const dueDate = v.dueDate
  const reminderAt = v.reminderAt
  const recurrence = v.recurrence
  const steps = v.steps
  const tags = v.tags
  if (typeof listId !== 'string') return false
  if (typeof important !== 'boolean') return false
  if (myDayPinDate !== null && typeof myDayPinDate !== 'string') return false
  if (dueDate !== null && typeof dueDate !== 'string') return false
  if (reminderAt !== null && typeof reminderAt !== 'number') return false
  if (recurrence !== null && !isRecurrence(recurrence)) return false
  if (!Array.isArray(steps) || !steps.every(isTaskStep)) return false
  if (!Array.isArray(tags) || !tags.every((t) => typeof t === 'string')) {
    return false
  }
  return true
}

function isTaskList(v: unknown): v is TaskList {
  if (!isRecord(v)) return false
  return (
    typeof v.id === 'string' &&
    typeof v.name === 'string' &&
    (v.emoji === undefined || typeof v.emoji === 'string') &&
    (v.accentKey === undefined || typeof v.accentKey === 'string')
  )
}

function isActiveView(v: unknown): v is ActiveView {
  if (!isRecord(v)) return false
  if (v.type === 'myDay' || v.type === 'important') return true
  if (v.type === 'list' && typeof v.listId === 'string') return true
  return false
}

function isSettings(v: unknown): v is AppSettings {
  if (!isRecord(v)) return false
  return (
    typeof v.showImportantNav === 'boolean' &&
    typeof v.showCompleted === 'boolean'
  )
}

/** Accepts v1 envelope or a bare array of todos (legacy). */
export function migrateToTodos(parsed: unknown): Todo[] | null {
  if (Array.isArray(parsed)) {
    const todos = parsed.filter(isTodo)
    return todos
  }
  if (!isRecord(parsed)) return null
  if (parsed.version === 1 && Array.isArray(parsed.todos)) {
    const todos = parsed.todos.filter(isTodo)
    return todos
  }
  return null
}

function todoToTask(todo: Todo, listId: string): Task {
  return {
    id: todo.id,
    title: todo.title,
    completed: todo.completed,
    createdAt: todo.createdAt,
    listId,
    important: false,
    myDayPinDate: null,
    dueDate: null,
    reminderAt: null,
    recurrence: null,
    steps: [],
    tags: [],
  }
}

export function migrateV1TodosToAppState(todos: Todo[]): AppState {
  const listId = newTodoId()
  const base = defaultAppState(listId)
  const tasks = todos.map((t) => todoToTask(t, listId))
  return {
    lists: base.lists,
    tasks,
    settings: base.settings,
    activeView: base.activeView,
    selectedTaskId: null,
    searchQuery: '',
    focusedTaskId: null,
    lastListForQuickAdd: base.lastListForQuickAdd,
  }
}

function normalizeV2Payload(p: PersistedV2): AppState | null {
  if (!Array.isArray(p.lists) || !p.lists.every(isTaskList)) return null
  if (!Array.isArray(p.tasks) || !p.tasks.every(isTask)) return null
  if (!isSettings(p.settings)) return null
  const listIds = new Set(p.lists.map((l) => l.id))
  if (listIds.size === 0) return null
  for (const t of p.tasks) {
    if (!listIds.has(t.listId)) return null
  }
  const activeView: ActiveView =
    p.activeView && isActiveView(p.activeView)
      ? p.activeView
      : { type: 'list', listId: p.lists[0].id }
  const lastList =
    p.lastListForQuickAdd && listIds.has(p.lastListForQuickAdd)
      ? p.lastListForQuickAdd
      : p.lists[0].id
  let view = activeView
  if (view.type === 'list' && !listIds.has(view.listId)) {
    view = { type: 'list', listId: p.lists[0].id }
  }
  return {
    lists: p.lists,
    tasks: p.tasks,
    settings: p.settings,
    activeView: view,
    selectedTaskId: null,
    searchQuery: '',
    focusedTaskId: null,
    lastListForQuickAdd: lastList,
  }
}

/** Parse export or storage JSON into full app state, migrating v1 when needed. */
export function parsePersistedToAppState(parsed: unknown): AppState | null {
  if (!isRecord(parsed)) return null
  if (parsed.version === 2 && Array.isArray(parsed.lists)) {
    return normalizeV2Payload(parsed as PersistedV2)
  }
  const todos = migrateToTodos(parsed)
  if (todos === null) return null
  return migrateV1TodosToAppState(todos)
}
