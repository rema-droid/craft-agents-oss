import { describe, it, expect } from 'bun:test'
import type { ActivityItem } from '../../components/chat/TurnCard'
import {
  extractOverlayCards,
  parseWebSearchResult,
  parseReadResult,
  parseBashResult,
  parseGrepResult,
  parseGlobResult,
  formatToolCommandPreview,
} from '../tool-parsers'
import type { OverlayData } from '../tool-parsers'

function makeActivity(overrides: Partial<ActivityItem>): ActivityItem {
  return {
    id: 'tool-1',
    type: 'tool',
    status: 'completed',
    timestamp: Date.now(),
    toolName: 'mcp__session__browser_tool',
    toolInput: {},
    content: '',
    ...overrides,
  }
}

describe('extractOverlayCards', () => {
  it('uses wrapper command verbatim for browser_tool input cards', () => {
    const activity = makeActivity({
      toolName: 'mcp__session__browser_tool',
      toolInput: { command: 'navigate https://example.com' },
      content: 'Navigated to: https://example.com\nTitle: Example',
    })

    const cards = extractOverlayCards(activity)
    expect(cards[0]?.label).toBe('Input')
    expect(cards[0]?.commandPreview).toBe('navigate https://example.com')
  })

  it('returns input + output cards for browser_tool with output', () => {
    const activity = makeActivity({
      toolName: 'mcp__session__browser_tool',
      toolInput: { command: 'snapshot' },
      content: JSON.stringify([{ ref: '@e1', role: 'button' }]),
    })

    const cards = extractOverlayCards(activity)
    expect(cards).toHaveLength(2)
    expect(cards[0]?.label).toBe('Input')
    expect(cards[0]?.commandPreview).toBe('snapshot')
    expect(cards[1]?.label).toBe('Output')
  })

  it('returns output-only card when command is empty', () => {
    const activity = makeActivity({
      toolName: 'mcp__session__browser_tool',
      toolInput: {},
      content: 'Missing command.',
    })

    const cards = extractOverlayCards(activity)
    // No meaningful input → output only
    expect(cards.length).toBeGreaterThanOrEqual(1)
    expect(cards[cards.length - 1]?.label).toBe('Output')
  })

  it('marks Write markdown output as document card data', () => {
    const activity = makeActivity({
      toolName: 'Write',
      toolInput: {
        path: '/tmp/notes.md',
        content: '# Weekly Notes\n\n- item',
      },
      content: '',
    })

    const cards = extractOverlayCards(activity)
    const output = cards.find(card => card.id === 'output')

    expect(output).toBeDefined()
    expect((output?.data as OverlayData).type).toBe('document')
  })

  it('keeps generic markdown-ish output as generic card data', () => {
    const markdownText = '# Heading\n\nSome paragraph text.'
    const activity = makeActivity({
      toolName: 'mcp__session__browser_tool',
      toolInput: { command: 'evaluate "document.body.innerText"' },
      content: markdownText,
    })

    const cards = extractOverlayCards(activity)
    const output = cards.find(card => card.id === 'output')

    expect(output).toBeDefined()
    expect((output?.data as OverlayData).type).toBe('generic')
    if (output?.data.type === 'generic') {
      expect(output.data.content).toBe(markdownText)
    }
  })
})

describe('tool result parser fast paths', () => {
  it('parseWebSearchResult fast path skips regex replacement when Links: is absent', () => {
    const plainText = 'Here is a plain text search summary without embedded links json.'
    expect(parseWebSearchResult(plainText)).toBe(plainText)

    const withLinks = 'Search results:\nLinks: [{"title":"Example","url":"https://example.com"}]'
    expect(parseWebSearchResult(withLinks)).toBe('Search results:\n**Links:**\n- [example.com - Example](https://example.com)')
  })

  it('parseReadResult handles plain text and JSON correctly', () => {
    const plainText = 'Plain file content line 1\nline 2'
    expect(parseReadResult(plainText)).toEqual({ content: plainText })

    const jsonRead = JSON.stringify({ file: { content: 'hello', numLines: 1, startLine: 10, totalLines: 100 } })
    expect(parseReadResult(jsonRead)).toEqual({
      content: 'hello',
      numLines: 1,
      startLine: 10,
      totalLines: 100,
    })

    // Also supports leading whitespace without failing fast path
    const jsonReadWithWhitespace = '\n  ' + jsonRead
    expect(parseReadResult(jsonReadWithWhitespace)).toEqual({
      content: 'hello',
      numLines: 1,
      startLine: 10,
      totalLines: 100,
    })
  })

  it('parseBashResult handles plain text, exit codes, and JSON correctly', () => {
    const plainText = 'Command output\nExit code: 1'
    expect(parseBashResult(plainText)).toEqual({
      output: plainText,
      exitCode: 1,
    })

    const jsonBash = JSON.stringify({ stdout: 'out', stderr: 'err', exitCode: 0 })
    expect(parseBashResult(jsonBash)).toEqual({
      output: 'out\nerr',
      exitCode: 0,
    })
  })

  it('parseGrepResult handles plain text and JSON correctly', () => {
    const plainText = 'file.txt:1:match'
    expect(parseGrepResult(plainText, 'match', '.', 'files_with_matches')).toEqual({
      output: plainText,
      description: 'Search for "match"',
      command: 'grep "match" . --files_with_matches',
    })

    const jsonGrep = JSON.stringify({ filenames: ['a.txt', 'b.txt'] })
    expect(parseGrepResult(jsonGrep, 'match', '.', 'files_with_matches')).toEqual({
      output: 'a.txt\nb.txt',
      description: 'Search for "match" (2 files)',
      command: 'grep "match" . --files_with_matches',
    })
  })

  it('parseGlobResult handles plain text and JSON correctly', () => {
    const plainText = 'file1.ts\nfile2.ts'
    expect(parseGlobResult(plainText, '*.ts', '.')).toEqual({
      output: plainText,
      description: 'Find files matching "*.ts"',
      command: 'glob "*.ts" in .',
    })

    const jsonGlob = JSON.stringify(['file1.ts', 'file2.ts'])
    expect(parseGlobResult(jsonGlob, '*.ts', '.')).toEqual({
      output: 'file1.ts\nfile2.ts',
      description: 'Find files matching "*.ts" (2 matches)',
      command: 'glob "*.ts" in .',
    })
  })

  it('formatToolCommandPreview handles empty input and formatted input efficiently', () => {
    expect(formatToolCommandPreview('read', {})).toBe('read')
    expect(formatToolCommandPreview('read', { path: 'foo.ts' })).toBe('read --path foo.ts')
  })
})
