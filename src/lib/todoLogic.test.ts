import { describe, expect, it } from 'vitest'
import {
  addTodoAtFront,
  createTodo,
  deleteTodo,
  filterTodos,
  toggleTodo,
  updateTodoTitle,
} from './todoLogic'
import type { Todo } from './todoTypes'

const t1: Todo = {
  id: 'a',
  title: 'one',
  completed: false,
  createdAt: 10,
}
const t2: Todo = {
  id: 'b',
  title: 'two',
  completed: true,
  createdAt: 20,
}

describe('todoLogic', () => {
  it('createTodo trims title', () => {
    const t = createTodo('  hi  ')
    expect(t.title).toBe('hi')
    expect(t.completed).toBe(false)
  })

  it('addTodoAtFront ignores blank', () => {
    expect(addTodoAtFront([t1], '   ')).toEqual([t1])
  })

  it('addTodoAtFront prepends', () => {
    const next = addTodoAtFront([t1], 'new')
    expect(next).toHaveLength(2)
    expect(next[0].title).toBe('new')
    expect(next[1]).toEqual(t1)
  })

  it('toggleTodo flips completion', () => {
    expect(toggleTodo([t1], 'a')[0].completed).toBe(true)
  })

  it('deleteTodo removes by id', () => {
    expect(deleteTodo([t1, t2], 'a')).toEqual([t2])
  })

  it('updateTodoTitle trims and skips empty', () => {
    expect(updateTodoTitle([t1], 'a', '  x  ')[0].title).toBe('x')
    expect(updateTodoTitle([t1], 'a', '   ')).toEqual([t1])
  })

  it('filterTodos', () => {
    expect(filterTodos([t1, t2], 'all')).toEqual([t1, t2])
    expect(filterTodos([t1, t2], 'active')).toEqual([t1])
    expect(filterTodos([t1, t2], 'completed')).toEqual([t2])
  })
})
