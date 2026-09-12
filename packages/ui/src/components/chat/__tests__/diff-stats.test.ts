/**
 * Unit tests for countLines and diff stat fast paths.
 */

import { describe, it, expect } from 'bun:test'
import { countLines, getDiffStats } from '../../code-viewer/ShikiDiffViewer'
import { parseDiffFromFile, type FileContents } from '@pierre/diffs'

describe('countLines', () => {
  it('returns 0 for empty or falsy strings', () => {
    expect(countLines('')).toBe(0)
  })

  it('counts single line without trailing newline', () => {
    expect(countLines('hello')).toBe(1)
  })

  it('counts single line with trailing newline', () => {
    expect(countLines('hello\n')).toBe(1)
  })

  it('counts multiple lines without trailing newline', () => {
    expect(countLines('hello\nworld')).toBe(2)
  })

  it('counts multiple lines with trailing newline', () => {
    expect(countLines('hello\nworld\n')).toBe(2)
    expect(countLines('line1\nline2\nline3\n')).toBe(3)
  })

  it('handles CRLF line endings correctly', () => {
    expect(countLines('hello\r\nworld\r\n')).toBe(2)
  })
})

describe('diff stats fast path equivalence', () => {
  it('matches parseDiffFromFile stats when creating a new file (Write tool)', () => {
    const contents = 'import React from "react"\n\nexport function Component() {\n  return <div>Hello</div>\n}\n'

    // Fast path calculation
    const fastPathAdditions = countLines(contents)

    // Full @pierre/diffs calculation
    const oldFile: FileContents = { name: 'file', contents: '', lang: 'text' }
    const newFile: FileContents = { name: 'file', contents, lang: 'text' }
    const fullDiff = parseDiffFromFile(oldFile, newFile)
    const fullStats = getDiffStats(fullDiff)

    expect(fastPathAdditions).toBe(fullStats.additions)
    expect(fullStats.deletions).toBe(0)
  })

  it('matches parseDiffFromFile stats when deleting an entire file', () => {
    const contents = 'line 1\nline 2\nline 3'

    // Fast path calculation
    const fastPathDeletions = countLines(contents)

    // Full @pierre/diffs calculation
    const oldFile: FileContents = { name: 'file', contents, lang: 'text' }
    const newFile: FileContents = { name: 'file', contents: '', lang: 'text' }
    const fullDiff = parseDiffFromFile(oldFile, newFile)
    const fullStats = getDiffStats(fullDiff)

    expect(fastPathDeletions).toBe(fullStats.deletions)
    expect(fullStats.additions).toBe(0)
  })
})
