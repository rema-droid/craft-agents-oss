import { describe, test, expect } from 'bun:test'
import { isGrepContentOutput } from './ansi-parser'

describe('isGrepContentOutput', () => {
  test('returns false for empty input', () => {
    expect(isGrepContentOutput('')).toBe(false)
  })

  test('returns true for standard grep matches', () => {
    const input = '123:const x = 1\n124:const y = 2\n'
    expect(isGrepContentOutput(input)).toBe(true)
  })

  test('returns true for grep context lines', () => {
    const input = '123-const x = 1\n124-const y = 2\n'
    expect(isGrepContentOutput(input)).toBe(true)
  })

  test('returns false for non-grep content output', () => {
    const input = 'This is some generic output\nWithout line numbers\n'
    expect(isGrepContentOutput(input)).toBe(false)
  })

  test('checks first 5 lines and stops', () => {
    const input = 'line 1\nline 2\nline 3\nline 4\nline 5\n123:grep match on line 6'
    expect(isGrepContentOutput(input)).toBe(false)

    const input2 = 'line 1\nline 2\nline 3\nline 4\n123:grep match on line 5'
    expect(isGrepContentOutput(input2)).toBe(true)
  })

  test('handles extremely long lines efficiently', () => {
    // 10MB line
    const massiveLine = 'a'.repeat(10 * 1024 * 1024)
    const input = `line 1\n${massiveLine}\n123:match`

    const startTime = performance.now()
    const result = isGrepContentOutput(input)
    const endTime = performance.now()

    expect(result).toBe(true)
    expect(endTime - startTime).toBeLessThan(150) // Robust threshold for VM execution (usually sub-1ms)
  })

  test('handles massive line counts efficiently', () => {
    // 200k lines
    const input = Array(200000).fill('some standard line').join('\n') + '\n123:match'

    const startTime = performance.now()
    const result = isGrepContentOutput(input)
    const endTime = performance.now()

    expect(result).toBe(false) // Should be false because the match is on line 200,001 (beyond first 5 lines)
    expect(endTime - startTime).toBeLessThan(150) // Robust threshold for VM execution
  })
})
