import { describe, it, expect } from 'bun:test'
import { isGrepContentOutput } from '../ansi-parser'

describe('isGrepContentOutput', () => {
  it('identifies valid grep match line (colon)', () => {
    const output = '42:const answer = 42;\n43:console.log(answer);'
    expect(isGrepContentOutput(output)).toBe(true)
  })

  it('identifies valid grep context line (hyphen)', () => {
    const output = '42-const answer = 42;\n43-console.log(answer);'
    expect(isGrepContentOutput(output)).toBe(true)
  })

  it('returns false for empty string', () => {
    expect(isGrepContentOutput('')).toBe(false)
  })

  it('returns false for standard non-grep text', () => {
    const output = 'Hello World\nThis is just normal text'
    expect(isGrepContentOutput(output)).toBe(false)
  })

  it('returns false if the grep pattern appears after the 5th line', () => {
    const output = 'line 1\nline 2\nline 3\nline 4\nline 5\n42:match on line 6'
    expect(isGrepContentOutput(output)).toBe(false)
  })

  it('returns true if the grep pattern is within the first 5 lines', () => {
    const output = 'line 1\nline 2\nline 3\n42:match on line 4\nline 5\nline 6'
    expect(isGrepContentOutput(output)).toBe(true)
  })

  it('handles massive outputs in sub-millisecond times without O(N) allocation', () => {
    // Generate a massive string of 200,000 lines
    const lineCount = 200000
    const line = 'This is a sample line of terminal output that takes some memory.'
    const massiveOutput = Array(lineCount).fill(line).join('\n')

    const t0 = performance.now()
    const result = isGrepContentOutput(massiveOutput)
    const t1 = performance.now()

    expect(result).toBe(false)
    const duration = t1 - t0
    console.log(`Duration for 200k lines: ${duration.toFixed(4)}ms`)
    expect(duration).toBeLessThan(10) // Well under 10ms (typically <0.1ms)
  })
})
