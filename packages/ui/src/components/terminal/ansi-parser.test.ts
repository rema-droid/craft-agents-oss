import { describe, it, expect } from 'bun:test'
import { isGrepContentOutput } from './ansi-parser'

describe('isGrepContentOutput', () => {
  it('correctly identifies valid grep match outputs', () => {
    const output = '123:match content\n124:another match\n'
    expect(isGrepContentOutput(output)).toBe(true)
  })

  it('correctly identifies valid grep context outputs', () => {
    const output = '123-context line\n124-another context\n'
    expect(isGrepContentOutput(output)).toBe(true)
  })

  it('rejects output without grep patterns', () => {
    const output = 'random log output\nsome other line\n'
    expect(isGrepContentOutput(output)).toBe(false)
  })

  it('handles empty string safely', () => {
    expect(isGrepContentOutput('')).toBe(false)
  })

  it('handles single line input correctly', () => {
    expect(isGrepContentOutput('123:match')).toBe(true)
    expect(isGrepContentOutput('no-match')).toBe(false)
  })

  it('performs efficiently on massive outputs (200,000+ lines)', () => {
    // Generate a massive 200,000 line non-grep output
    const line = 'This is a standard log line from a compiler or some other process\n'
    const linesCount = 200000
    const massiveOutput = line.repeat(linesCount)

    // Warm up the JIT compiler to ensure accurate performance measuring
    isGrepContentOutput(massiveOutput)

    const start = performance.now()
    const result = isGrepContentOutput(massiveOutput)
    const end = performance.now()

    expect(result).toBe(false)
    const elapsed = end - start
    console.log(`Massive output processing time: ${elapsed.toFixed(4)}ms`)

    // Ensure it runs in sub-milliseconds (e.g., < 10ms)
    expect(elapsed).toBeLessThan(10)
  })
})
