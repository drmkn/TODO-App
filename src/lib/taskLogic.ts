import type {
  ActiveView,
  AppSettings,
  Task,
  TaskList,
  TaskStep,
} from './appTypes'
import { newTodoId } from './todoId'
import { addDaysToDateKey, compareDateKeys, localDateKey } from './dateKey'
import { mergeTitleTagsIntoTaskTags, taskMatchesSearch } from './tags'

export function createEmptyTask(
  listId: string,
  title: string,
  overrides: Partial<
    Pick<
      Task,
      'important' | 'myDayPinDate' | 'dueDate' | 'reminderAt' | 'recurrence'
    >
  > = {},
): Task {
  const t = title.trim()
  return {
    id: newTodoId(),
    title: t,
    completed: false,
    createdAt: Date.now(),
    listId,
    important: overrides.important ?? false,
    myDayPinDate: overrides.myDayPinDate ?? null,
    dueDate: overrides.dueDate ?? null,
    reminderAt: overrides.reminderAt ?? null,
    recurrence: overrides.recurrence ?? null,
    steps: [],
    tags: mergeTitleTagsIntoTaskTags(t, []),
  }
}

export function updateTaskTitle(task: Task, title: string): Task {
  const t = title.trim()
  if (!t) return task
  return {
    ...task,
    title: t,
    tags: mergeTitleTagsIntoTaskTags(t, task.tags),
  }
}

export function tasksForActiveView(
  tasks: Task[],
  view: ActiveView,
  todayKey: string,
): Task[] {
  if (view.type === 'myDay') {
    return tasks.filter((x) => x.myDayPinDate === todayKey)
  }
  if (view.type === 'important') {
    return tasks.filter((x) => x.important)
  }
  return tasks.filter((x) => x.listId === view.listId)
}

export function applyVisibilityAndSearch(
  tasks: Task[],
  settings: AppSettings,
  searchQuery: string,
): Task[] {
  let out = tasks
  if (!settings.showCompleted) {
    out = out.filter((x) => !x.completed)
  }
  if (searchQuery.trim()) {
    out = out.filter((t) => taskMatchesSearch(t, searchQuery))
  }
  return out
}

export function sortTasksForDisplay(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1
    return b.createdAt - a.createdAt
  })
}

export function advanceDueForRecurrence(
  dueDate: string | null,
  intervalDays: number,
  todayKey: string,
): string | null {
  if (intervalDays < 1) return dueDate
  let next = dueDate ?? todayKey
  let guard = 0
  while (compareDateKeys(next, todayKey) < 0 && guard < 5000) {
    next = addDaysToDateKey(next, intervalDays)
    guard += 1
  }
  if (compareDateKeys(next, todayKey) < 0) {
    next = addDaysToDateKey(todayKey, intervalDays)
  }
  return next
}

/** Apply recurrence when user marks task complete. Returns updated task or replacement. */
export function applyRecurrenceOnComplete(
  task: Task,
  todayKey: string,
): Task | null {
  if (!task.recurrence) return null

  if (task.recurrence.basedOn === 'completion') {
    const nextDue = addDaysToDateKey(todayKey, task.recurrence.intervalDays)
    return {
      ...task,
      completed: false,
      dueDate: nextDue,
      myDayPinDate: null,
      reminderAt: null,
      steps: task.steps.map((s) => ({ ...s, done: false })),
    }
  }

  const nextDue = advanceDueForRecurrence(
    task.dueDate,
    task.recurrence.intervalDays,
    todayKey,
  )
  return {
    ...task,
    completed: false,
    dueDate: nextDue,
    steps: task.steps.map((s) => ({ ...s, done: false })),
  }
}

export function createStep(title: string): TaskStep {
  const t = title.trim()
  return { id: newTodoId(), title: t, done: false }
}

export function defaultAppState(nowListId: string): {
  lists: TaskList[]
  settings: AppSettings
  activeView: ActiveView
  lastListForQuickAdd: string
} {
  return {
    lists: [
      {
        id: nowListId,
        name: 'Tasks',
        emoji: '📋',
        accentKey: 'default',
      },
    ],
    settings: {
      showImportantNav: true,
      showCompleted: true,
    },
    activeView: { type: 'list', listId: nowListId },
    lastListForQuickAdd: nowListId,
  }
}

export function localNowKey(): string {
  return localDateKey()
}

export function selectVisibleTasks(s: {
  tasks: Task[]
  activeView: ActiveView
  settings: AppSettings
  searchQuery: string
}): Task[] {
  const todayKey = localDateKey()
  const scoped = tasksForActiveView(s.tasks, s.activeView, todayKey)
  const filtered = applyVisibilityAndSearch(scoped, s.settings, s.searchQuery)
  return sortTasksForDisplay(filtered)
}
