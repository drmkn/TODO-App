export function newTodoId(): string {
  return crypto.randomUUID()
}
