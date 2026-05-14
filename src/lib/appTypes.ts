export type TaskStep = {
  id: string
  title: string
  done: boolean
}

export type Recurrence = {
  intervalDays: number
  basedOn: 'completion' | 'due'
}

export type Task = {
  id: string
  title: string
  completed: boolean
  createdAt: number
  listId: string
  important: boolean
  myDayPinDate: string | null
  dueDate: string | null
  reminderAt: number | null
  recurrence: Recurrence | null
  steps: TaskStep[]
  tags: string[]
}

export type TaskList = {
  id: string
  name: string
  emoji?: string
  accentKey?: string
}

export type AppSettings = {
  showImportantNav: boolean
  showCompleted: boolean
}

export type ActiveView =
  | { type: 'myDay' }
  | { type: 'important' }
  | { type: 'list'; listId: string }

export type AppState = {
  lists: TaskList[]
  tasks: Task[]
  settings: AppSettings
  activeView: ActiveView
  selectedTaskId: string | null
  searchQuery: string
  focusedTaskId: string | null
  lastListForQuickAdd: string
}

export const ACCENT_KEYS = [
  'default',
  'blue',
  'teal',
  'green',
  'orange',
  'purple',
  'pink',
  'red',
] as const

export type AccentKey = (typeof ACCENT_KEYS)[number]
