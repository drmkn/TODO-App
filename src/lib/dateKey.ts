/** Local calendar date as YYYY-MM-DD */
export function localDateKey(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseDateKey(key: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key)
  if (!m) return null
  const y = Number(m[1])
  const mo = Number(m[2]) - 1
  const d = Number(m[3])
  const dt = new Date(y, mo, d)
  if (dt.getFullYear() !== y || dt.getMonth() !== mo || dt.getDate() !== d) {
    return null
  }
  return dt
}

export function addDaysToDateKey(key: string, days: number): string {
  const dt = parseDateKey(key)
  if (!dt) return key
  dt.setDate(dt.getDate() + days)
  return localDateKey(dt)
}

export function compareDateKeys(a: string, b: string): number {
  return a.localeCompare(b)
}
