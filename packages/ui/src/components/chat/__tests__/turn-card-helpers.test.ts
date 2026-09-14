import { describe, test, expect } from 'bun:test'
import { countWords, stripMarkdown, formatToolInput, stripSessionFolderPath, hasProperties } from '../turn-card-helpers'

describe('TurnCard helper functions', () => {
  describe('countWords', () => {
    test('handles empty string and whitespace', () => {
      expect(countWords('')).toBe(0)
      expect(countWords('   ')).toBe(0)
      expect(countWords('\t\n\r  ')).toBe(0)
    })

    test('counts single and multiple words accurately', () => {
      expect(countWords('hello')).toBe(1)
      expect(countWords('hello world')).toBe(2)
      expect(countWords('  hello   world  ')).toBe(2)
      expect(countWords('The quick brown fox jumps over the lazy dog.')).toBe(9)
    })

    test('handles newlines, tabs, and unicode whitespace', () => {
      expect(countWords('Line 1\nLine 2\nLine 3')).toBe(6)
      expect(countWords('Tab1\tTab2\r\nTab3')).toBe(3)
      expect(countWords('Non-breaking\u00A0space test')).toBe(3)
    })
  })

  describe('stripMarkdown', () => {
    test('returns plain text intact after collapsing spaces', () => {
      expect(stripMarkdown('Hello world')).toBe('Hello world')
      expect(stripMarkdown('  Multiple   spaces   here  ')).toBe('Multiple spaces here')
    })

    test('strips headers, bold, italic, code blocks, and links', () => {
      expect(stripMarkdown('# Header Title')).toBe('Header Title')
      expect(stripMarkdown('**bold** and *italic* text')).toBe('bold and italic text')
      expect(stripMarkdown('Here is `inline code` and a link [Google](https://google.com)')).toBe(
        'Here is inline code and a link Google'
      )
      expect(stripMarkdown('```ts\nconst x = 1\n```')).toBe('const x = 1')
    })
  })

  describe('hasProperties', () => {
    test('returns false for empty object, true for non-empty object', () => {
      expect(hasProperties({})).toBe(false)
      expect(hasProperties({ a: 1 })).toBe(true)
    })
  })

  describe('formatToolInput', () => {
    test('returns empty string for undefined or empty input', () => {
      expect(formatToolInput(undefined)).toBe('')
      expect(formatToolInput({})).toBe('')
    })

    test('returns formatted string for populated tool input', () => {
      expect(formatToolInput({ description: 'Testing tool', file_path: 'src/app.ts' }, 'Read')).toBe(
        'src/app.ts'
      )
    })

    test('ignores call_llm tool input', () => {
      expect(formatToolInput({ model: 'gpt-4' }, 'mcp__session__call_llm')).toBe('')
    })
  })

  describe('stripSessionFolderPath', () => {
    test('strips session and workspace paths correctly', () => {
      const sessionPath = '/workspaces/123/sessions/abc'
      expect(stripSessionFolderPath('/workspaces/123/sessions/abc/file.txt', sessionPath)).toBe('file.txt')
      expect(stripSessionFolderPath('/workspaces/123/other.txt', sessionPath)).toBe('other.txt')
      expect(stripSessionFolderPath('/some/other/path.txt', sessionPath)).toBe('/some/other/path.txt')
    })
  })
})
