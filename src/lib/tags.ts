const TAG_IN_TITLE = /(?:^|\s)#([a-zA-Z0-9_\-\u00c0-\u024f]+)/g

export function extractHashtagsFromTitle(title: string): string[] {
  const out = new Set<string>()
  let m: RegExpExecArray | null
  const re = new RegExp(TAG_IN_TITLE.source, TAG_IN_TITLE.flags)
  while ((m = re.exec(title)) !== null) {
    out.add(m[1].toLowerCase())
  }
  return [...out]
}

export function mergeTitleTagsIntoTaskTags(
  title: string,
  existing: string[],
): string[] {
  const fromTitle = extractHashtagsFromTitle(title)
  const merged = new Set(existing.map((t) => t.toLowerCase()))
  for (const t of fromTitle) merged.add(t)
  return [...merged].sort()
}

export function taskMatchesSearch(
  task: { title: string; tags: string[] },
  rawQuery: string,
): boolean {
  const q = rawQuery.trim().toLowerCase()
  if (!q) return true
  const noHash = q.startsWith('#') ? q.slice(1) : q
  if (task.title.toLowerCase().includes(q)) return true
  if (task.title.toLowerCase().includes(noHash)) return true
  return task.tags.some((t) => t.includes(noHash))
}
