import { create } from 'zustand'
import {
  addTodoAtFront,
  deleteTodo as removeTodoFromList,
  toggleTodo as applyToggleToList,
  updateTodoTitle as applyTitleUpdate,
} from '../lib/todoLogic'
import type { Filter, Todo } from '../lib/todoTypes'
import { loadTodosFromStorage, scheduleSaveTodos } from '../lib/storage'

export type { Filter, Todo } from '../lib/todoTypes'

type TodoStore = {
  todos: Todo[]
  filter: Filter
  focusedId: string | null
  importTodos: (next: Todo[]) => void
  addTodo: (title: string) => void
  toggleTodo: (id: string) => void
  deleteTodo: (id: string) => void
  updateTodoTitle: (id: string, title: string) => void
  setFilter: (f: Filter) => void
  setFocusedId: (id: string | null) => void
}

export const useTodoStore = create<TodoStore>((set) => ({
  todos: loadTodosFromStorage(),
  filter: 'all',
  focusedId: null,
  importTodos: (next) => set({ todos: next }),
  addTodo: (title) => set((s) => ({ todos: addTodoAtFront(s.todos, title) })),
  toggleTodo: (id) => set((s) => ({ todos: applyToggleToList(s.todos, id) })),
  deleteTodo: (id) =>
    set((s) => ({
      todos: removeTodoFromList(s.todos, id),
      focusedId: s.focusedId === id ? null : s.focusedId,
    })),
  updateTodoTitle: (id, title) =>
    set((s) => ({ todos: applyTitleUpdate(s.todos, id, title) })),
  setFilter: (filter) => set({ filter }),
  setFocusedId: (focusedId) => set({ focusedId }),
}))

useTodoStore.subscribe((state, prev) => {
  if (state.todos !== prev.todos) {
    scheduleSaveTodos(state.todos)
  }
})
