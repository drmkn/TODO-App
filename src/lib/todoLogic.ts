import type { Filter, Todo } from './todoTypes'
import { newTodoId } from './todoId'

export function createTodo(title: string): Todo {
  const t = title.trim()
  return {
    id: newTodoId(),
    title: t,
    completed: false,
    createdAt: Date.now(),
  }
}

export function addTodoAtFront(todos: Todo[], title: string): Todo[] {
  const t = title.trim()
  if (!t) return todos
  return [createTodo(t), ...todos]
}

export function toggleTodo(todos: Todo[], id: string): Todo[] {
  return todos.map((x) => (x.id === id ? { ...x, completed: !x.completed } : x))
}

export function deleteTodo(todos: Todo[], id: string): Todo[] {
  return todos.filter((x) => x.id !== id)
}

export function updateTodoTitle(
  todos: Todo[],
  id: string,
  title: string,
): Todo[] {
  const t = title.trim()
  if (!t) return todos
  return todos.map((x) => (x.id === id ? { ...x, title: t } : x))
}

export function filterTodos(todos: Todo[], filter: Filter): Todo[] {
  if (filter === 'active') return todos.filter((x) => !x.completed)
  if (filter === 'completed') return todos.filter((x) => x.completed)
  return todos
}
