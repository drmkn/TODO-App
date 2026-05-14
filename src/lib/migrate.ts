import type { Todo } from './todoTypes'

export type PersistedV1 = {
  version: 1
  todos: Todo[]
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

/** Accepts v1 envelope or a bare array of todos (legacy). */
export function migrateToTodos(parsed: unknown): Todo[] | null {
  if (Array.isArray(parsed)) {
    const todos = parsed.filter(isTodo)
    return todos.length ? todos : []
  }
  if (!isRecord(parsed)) return null
  if (parsed.version === 1 && Array.isArray(parsed.todos)) {
    const todos = parsed.todos.filter(isTodo)
    return todos
  }
  return null
}
