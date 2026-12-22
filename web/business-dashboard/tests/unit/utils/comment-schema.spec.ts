import { describe, expect, it } from 'vitest'

// the setup file's i18n returns english for known keys
const errors = (comment: string) => {
  const result = getCommentSchema('Enter a comment.').safeParse({ comment })
  return result.success ? [] : result.error.issues.map(issue => [issue.path.join('.'), issue.message])
}

describe('getCommentSchema', () => {
  it('passes a comment', () => {
    expect(errors('a detail')).toEqual([])
  })

  it('requires the comment', () => {
    expect(errors('')).toEqual([['comment', 'Enter a comment.']])
    expect(errors(' \n ')).toEqual([['comment', 'Enter a comment.']])
  })

  it('limits the comment to 2000 characters', () => {
    expect(errors('a'.repeat(2000))).toEqual([])
    expect(errors('a'.repeat(2001))).toEqual([['comment', 'Maximum 2000 characters']])
  })
})
