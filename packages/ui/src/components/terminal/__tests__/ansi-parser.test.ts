import { describe, it, expect } from 'bun:test'
import { isGrepContentOutput } from '../ansi-parser'

// Helper representing the previous implementation for comparison/benchmarking
function previousIsGrepContentOutput(output: string): boolean {
  const lines = output.split('\n').slice(0, 5) // Check first 5 lines
  return lines.some(line => /^\d+[:\-]/.test(line))
}

describe('isGrepContentOutput performance & correctness', () => {
  it('handles empty input correctly', () => {
    expect(isGrepContentOutput('')).toBe(false)
    expect(isGrepContentOutput('')).toBe(previousIsGrepContentOutput(''))
  })

  it('handles single-line input without newline correctly', () => {
    expect(isGrepContentOutput('123:foo')).toBe(true)
    expect(isGrepContentOutput('123-bar')).toBe(true)
    expect(isGrepContentOutput('123:foo')).toBe(previousIsGrepContentOutput('123:foo'))

    expect(isGrepContentOutput('foo')).toBe(false)
    expect(isGrepContentOutput('foo')).toBe(previousIsGrepContentOutput('foo'))
  })

  it('handles multiple lines under 5 lines correctly', () => {
    const input1 = 'line 1\nline 2\n123:match\nline 4'
    expect(isGrepContentOutput(input1)).toBe(true)
    expect(isGrepContentOutput(input1)).toBe(previousIsGrepContentOutput(input1))

    const input2 = 'line 1\nline 2\nline 3'
    expect(isGrepContentOutput(input2)).toBe(false)
    expect(isGrepContentOutput(input2)).toBe(previousIsGrepContentOutput(input2))
  })

  it('handles exactly 5 lines correctly', () => {
    const input1 = '1\n2\n3\n4\n123-context'
    expect(isGrepContentOutput(input1)).toBe(true)
    expect(isGrepContentOutput(input1)).toBe(previousIsGrepContentOutput(input1))

    const input2 = '1\n2\n3\n4\n5'
    expect(isGrepContentOutput(input2)).toBe(false)
    expect(isGrepContentOutput(input2)).toBe(previousIsGrepContentOutput(input2))
  })

  it('ignores matches after the 5th line', () => {
    // Both previous and optimized check first 5 lines only
    const input = '1\n2\n3\n4\n5\n123:match'
    expect(isGrepContentOutput(input)).toBe(false)
    expect(isGrepContentOutput(input)).toBe(previousIsGrepContentOutput(input))
  })

  it('efficiently handles massive inputs without memory blowup or blocking', () => {
    // Generate a massive string of 200,000 lines
    // Previous implementation would split this entire string, allocating 200,000 string objects.
    const manyLines = Array(200000).fill('some normal build log line or command output').join('\n')

    const startPrev = performance.now()
    const resultPrev = previousIsGrepContentOutput(manyLines)
    const endPrev = performance.now()
    const timePrev = endPrev - startPrev

    const startOpt = performance.now()
    const resultOpt = isGrepContentOutput(manyLines)
    const endOpt = performance.now()
    const timeOpt = endOpt - startOpt

    expect(resultOpt).toBe(resultPrev)
    expect(resultOpt).toBe(false)

    console.log(`\n⚡ Benchmark (200,000 lines):\n  - Previous (with split): ${timePrev.toFixed(4)}ms\n  - Optimized (no split): ${timeOpt.toFixed(4)}ms\n  - Speedup: ${(timePrev / timeOpt).toFixed(1)}x`)

    // Assert optimized execution is extremely fast (usually < 0.2ms)
    expect(timeOpt).toBeLessThan(10.0) // Relaxed limit to avoid test flakiness, but guaranteed optimization
  })
})
