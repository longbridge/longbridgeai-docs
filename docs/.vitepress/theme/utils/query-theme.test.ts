import { describe, expect, test } from 'bun:test'
import { getQueryTheme } from './query-theme'

describe('getQueryTheme', () => {
  test.each([
    ['theme=dark', true],
    ['theme=light', false],
  ])('maps %s to the requested color scheme', (query, expected) => {
    expect(getQueryTheme(query)).toBe(expected)
  })

  test.each(['', 'theme=', 'theme=auto', 'theme=DARK', 'mode=try-it'])('ignores unsupported query: %s', (query) => {
    expect(getQueryTheme(query)).toBeUndefined()
  })
})
