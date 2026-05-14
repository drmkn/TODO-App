import { create } from 'zustand'
import type {
  ActiveView,
  AppSettings,
  AppState,
  Task,
  TaskList,
} from '../lib/appTypes'
import {
  applyRecurrenceOnComplete,
  applyVisibilityAndSearch,
  createEmptyTask,
  createStep,
  localNowKey,
  sortTasksForDisplay,
  tasksForActiveView,
  updateTaskTitle as applyTaskTitleUpdate,
} from '../lib/taskLogic'
import { newTodoId } from '../lib/todoId'
import {
  exportAppJson,
  importAppStateFromJsonText,
  loadAppStateFromStorage,
  scheduleSaveAppState,
} from '../lib/storage'
import { localDateKey } from '../lib/dateKey'

export type { AppState, Task, TaskList, ActiveView } from '../lib/appTypes'

type AppStore = AppState & {
  importFullState: (next: AppState) => void
  addTaskFromQuickAdd: (title: string) => void
  toggleTaskComplete: (id: string) => void
  deleteTask: (id: string) => void
  updateTaskTitle: (id: string, title: string) => void
  setActiveView: (v: ActiveView) => void
  setSelectedTaskId: (id: string | null) => void
  setSearchQuery: (q: string) => void
  setFocusedTaskId: (id: string | null) => void
  toggleTaskImportant: (id: string) => void
  setTaskMyDayPinned: (id: string, pinned: boolean) => void
  moveTaskToList: (id: string, listId: string) => void
  setTaskDueDate: (id: string, due: string | null) => void
  setTaskReminderAt: (id: string, at: number | null) => void
  setTaskRecurrence: (id: string, r: Task['recurrence']) => void
  addTaskStep: (taskId: string, title: string) => void
  updateTaskStepTitle: (taskId: string, stepId: string, title: string) => void
  toggleTaskStep: (taskId: string, stepId: string) => void
  deleteTaskStep: (taskId: string, stepId: string) => void
  addList: (name: string) => void
  updateList: (
    listId: string,
    patch: Partial<Pick<TaskList, 'name' | 'emoji' | 'accentKey'>>,
  ) => void
  deleteList: (listId: string) => void
  patchSettings: (patch: Partial<AppSettings>) => void
  getVisibleTasks: () => Task[]
  exportJson: () => string
  importJson: (text: string) => boolean
}

function pickQuickAddContext(s: AppState): {
  listId: string
  important?: boolean
  myDayPinDate?: string | null
} {
  const today = localNowKey()
  if (s.activeView.type === 'myDay') {
    return {
      listId: s.lastListForQuickAdd,
      myDayPinDate: today,
    }
  }
  if (s.activeView.type === 'important') {
    return { listId: s.lastListForQuickAdd, important: true }
  }
  return { listId: s.activeView.listId }
}

export const useAppStore = create<AppStore>((set, get) => ({
  ...loadAppStateFromStorage(),

  importFullState: (next) =>
    set({
      lists: next.lists,
      tasks: next.tasks,
      settings: next.settings,
      activeView: next.activeView,
      lastListForQuickAdd: next.lastListForQuickAdd,
      selectedTaskId: null,
      focusedTaskId: null,
      searchQuery: next.searchQuery ?? '',
    }),

  addTaskFromQuickAdd: (title) =>
    set((s) => {
      const ctx = pickQuickAddContext(s)
      const listId =
        s.lists.some((l) => l.id === ctx.listId) && ctx.listId
          ? ctx.listId
          : s.lists[0]?.id
      if (!listId) return s
      const task = createEmptyTask(listId, title, {
        important: ctx.important,
        myDayPinDate: ctx.myDayPinDate ?? null,
      })
      return {
        ...s,
        tasks: [task, ...s.tasks],
        lastListForQuickAdd: listId,
      }
    }),

  toggleTaskComplete: (id) =>
    set((s) => {
      const task = s.tasks.find((t) => t.id === id)
      if (!task) return s
      if (task.completed) {
        return {
          ...s,
          tasks: s.tasks.map((t) =>
            t.id === id ? { ...t, completed: false } : t,
          ),
        }
      }
      if (task.recurrence) {
        const next = applyRecurrenceOnComplete(task, localNowKey())
        if (next) {
          return { ...s, tasks: s.tasks.map((t) => (t.id === id ? next : t)) }
        }
      }
      return {
        ...s,
        tasks: s.tasks.map((t) =>
          t.id === id ? { ...t, completed: true } : t,
        ),
      }
    }),

  deleteTask: (id) =>
    set((s) => ({
      ...s,
      tasks: s.tasks.filter((t) => t.id !== id),
      selectedTaskId: s.selectedTaskId === id ? null : s.selectedTaskId,
      focusedTaskId: s.focusedTaskId === id ? null : s.focusedTaskId,
    })),

  updateTaskTitle: (id, title) =>
    set((s) => ({
      ...s,
      tasks: s.tasks.map((t) => {
        if (t.id !== id) return t
        return applyTaskTitleUpdate(t, title)
      }),
    })),

  setActiveView: (activeView) =>
    set((s) => {
      let lastListForQuickAdd = s.lastListForQuickAdd
      if (activeView.type === 'list') {
        lastListForQuickAdd = activeView.listId
      }
      return { ...s, activeView, lastListForQuickAdd }
    }),

  setSelectedTaskId: (selectedTaskId) => set({ selectedTaskId }),

  setSearchQuery: (searchQuery) => set({ searchQuery }),

  setFocusedTaskId: (focusedTaskId) => set({ focusedTaskId }),

  toggleTaskImportant: (id) =>
    set((s) => ({
      ...s,
      tasks: s.tasks.map((t) =>
        t.id === id ? { ...t, important: !t.important } : t,
      ),
    })),

  setTaskMyDayPinned: (id, pinned) =>
    set((s) => ({
      ...s,
      tasks: s.tasks.map((t) =>
        t.id === id ? { ...t, myDayPinDate: pinned ? localNowKey() : null } : t,
      ),
    })),

  moveTaskToList: (id, listId) =>
    set((s) => {
      if (!s.lists.some((l) => l.id === listId)) return s
      return {
        ...s,
        tasks: s.tasks.map((t) => (t.id === id ? { ...t, listId } : t)),
      }
    }),

  setTaskDueDate: (id, dueDate) =>
    set((s) => ({
      ...s,
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, dueDate } : t)),
    })),

  setTaskReminderAt: (id, reminderAt) =>
    set((s) => ({
      ...s,
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, reminderAt } : t)),
    })),

  setTaskRecurrence: (id, recurrence) =>
    set((s) => ({
      ...s,
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, recurrence } : t)),
    })),

  addTaskStep: (taskId, title) =>
    set((s) => {
      const step = createStep(title)
      if (!step.title) return s
      return {
        ...s,
        tasks: s.tasks.map((t) =>
          t.id === taskId ? { ...t, steps: [...t.steps, step] } : t,
        ),
      }
    }),

  updateTaskStepTitle: (taskId, stepId, title) =>
    set((s) => ({
      ...s,
      tasks: s.tasks.map((t) => {
        if (t.id !== taskId) return t
        const t2 = title.trim()
        if (!t2) return t
        return {
          ...t,
          steps: t.steps.map((st) =>
            st.id === stepId ? { ...st, title: t2 } : st,
          ),
        }
      }),
    })),

  toggleTaskStep: (taskId, stepId) =>
    set((s) => ({
      ...s,
      tasks: s.tasks.map((t) => {
        if (t.id !== taskId) return t
        return {
          ...t,
          steps: t.steps.map((st) =>
            st.id === stepId ? { ...st, done: !st.done } : st,
          ),
        }
      }),
    })),

  deleteTaskStep: (taskId, stepId) =>
    set((s) => ({
      ...s,
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? { ...t, steps: t.steps.filter((st) => st.id !== stepId) }
          : t,
      ),
    })),

  addList: (name) =>
    set((s) => {
      const n = name.trim()
      if (!n) return s
      const list: TaskList = {
        id: newTodoId(),
        name: n,
        emoji: '📝',
        accentKey: 'default',
      }
      return {
        ...s,
        lists: [...s.lists, list],
        activeView: { type: 'list', listId: list.id },
        lastListForQuickAdd: list.id,
      }
    }),

  updateList: (listId, patch) =>
    set((s) => ({
      ...s,
      lists: s.lists.map((l) => (l.id === listId ? { ...l, ...patch } : l)),
    })),

  deleteList: (listId) =>
    set((s) => {
      if (s.lists.length <= 1) return s
      const fallback = s.lists.find((l) => l.id !== listId)!
      const lists = s.lists.filter((l) => l.id !== listId)
      const tasks = s.tasks.map((t) =>
        t.listId === listId ? { ...t, listId: fallback.id } : t,
      )
      let activeView = s.activeView
      if (activeView.type === 'list' && activeView.listId === listId) {
        activeView = { type: 'list', listId: fallback.id }
      }
      const lastListForQuickAdd =
        s.lastListForQuickAdd === listId ? fallback.id : s.lastListForQuickAdd
      return { ...s, lists, tasks, activeView, lastListForQuickAdd }
    }),

  patchSettings: (patch) =>
    set((s) => ({
      ...s,
      settings: { ...s.settings, ...patch },
    })),

  getVisibleTasks: () => {
    const s = get()
    const today = localDateKey()
    const scoped = tasksForActiveView(s.tasks, s.activeView, today)
    const filtered = applyVisibilityAndSearch(scoped, s.settings, s.searchQuery)
    return sortTasksForDisplay(filtered)
  },

  exportJson: () => exportAppJson(get()),

  importJson: (text) => {
    const next = importAppStateFromJsonText(text)
    if (!next) return false
    get().importFullState(next)
    return true
  },
}))

useAppStore.subscribe((state, prev) => {
  if (
    state.lists !== prev.lists ||
    state.tasks !== prev.tasks ||
    state.settings !== prev.settings ||
    state.activeView !== prev.activeView ||
    state.lastListForQuickAdd !== prev.lastListForQuickAdd
  ) {
    scheduleSaveAppState(state)
  }
})
