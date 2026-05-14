import { describe, expect, it } from 'vitest'
import {
  extractHashtagsFromTitle,
  mergeTitleTagsIntoTaskTags,
  taskMatchesSearch,
} from './tags'

describe('tags', () => {
  it('extractHashtagsFromTitle finds tags', () => {
    expect(extractHashtagsFromTitle('Hello #learn #code')).toEqual([
      'learn',
      'code',
    ])
  })

  it('mergeTitleTagsIntoTaskTags merges unique', () => {
    expect(mergeTitleTagsIntoTaskTags('Hi #a', ['b'])).toEqual(['a', 'b'])
  })

  it('taskMatchesSearch', () => {
    expect(taskMatchesSearch({ title: 'Read book', tags: ['learn'] }, '')).toBe(
      true,
    )
    expect(
      taskMatchesSearch({ title: 'Read book', tags: ['learn'] }, 'book'),
    ).toBe(true)
    expect(
      taskMatchesSearch({ title: 'Read book', tags: ['learn'] }, '#learn'),
    ).toBe(true)
    expect(
      taskMatchesSearch({ title: 'Read book', tags: ['learn'] }, 'xyz'),
    ).toBe(false)
  })
})
