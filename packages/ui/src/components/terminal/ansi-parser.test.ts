import { describe, it, expect } from 'bun:test'
import { isGrepContentOutput } from './ansi-parser'

describe('isGrepContentOutput', () => {
  it('identifies standard outputs as false', () => {
    expect(isGrepContentOutput('hello world')).toBe(false)
    expect(isGrepContentOutput('123 hello')).toBe(false)
    expect(isGrepContentOutput('line 1\nline 2\nline 3')).toBe(false)
    expect(isGrepContentOutput('')).toBe(false)
  })

  it('identifies grep match outputs as true', () => {
    expect(isGrepContentOutput('123:matching line')).toBe(true)
    expect(isGrepContentOutput('line 1\n123:matching line\nline 3')).toBe(true)
  })

  it('identifies grep context outputs as true', () => {
    expect(isGrepContentOutput('123-context line')).toBe(true)
    expect(isGrepContentOutput('line 1\n123-context line\nline 3')).toBe(true)
  })

  it('handles edge cases gracefully', () => {
    expect(isGrepContentOutput('1')).toBe(false)
    expect(isGrepContentOutput('123')).toBe(false)
    expect(isGrepContentOutput('123:')).toBe(true)
    expect(isGrepContentOutput('123-')).toBe(true)
    expect(isGrepContentOutput('123:\n')).toBe(true)
  })

  it('completes on massive input in sub-millisecond time', () => {
    // Generate a massive string of 200,000 lines
    const lineCount = 200000
    const massiveLines = Array.from({ length: lineCount }, (_, i) => `line content ${i}`).join('\n')

    // Measure time taken by isGrepContentOutput
    const start = performance.now()
    const result = isGrepContentOutput(massiveLines)
    const duration = performance.now() - start

    expect(result).toBe(false)
    expect(duration).toBeLessThan(1.0) // Must be sub-millisecond
    console.log(`[BENCHMARK] isGrepContentOutput processed ${lineCount} lines in ${duration.toFixed(4)}ms`)
  })

  it('handles extremely long single lines without memory blowup', () => {
    // Generate a line with 10 million characters
    const longLine = 'a'.repeat(10000000)

    const start = performance.now()
    const result = isGrepContentOutput(longLine)
    const duration = performance.now() - start

    expect(result).toBe(false)
    expect(duration).toBeLessThan(1.0) // Must be sub-millisecond
    console.log(`[BENCHMARK] isGrepContentOutput processed 10M char line in ${duration.toFixed(4)}ms`)
  })
})
