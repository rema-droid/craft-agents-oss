/**
 * Tests for ANSI parsing utilities in ansi-parser.ts
 */

import { describe, it, expect } from 'bun:test'
import { isGrepContentOutput } from './ansi-parser'

describe('isGrepContentOutput', () => {
  describe('correctness', () => {
    it('returns false for empty input', () => {
      expect(isGrepContentOutput('')).toBe(false)
    })

    it('returns false for plain text with no grep patterns', () => {
      expect(isGrepContentOutput('hello world')).toBe(false)
      expect(isGrepContentOutput('123 hello')).toBe(false)
      expect(isGrepContentOutput('line 1: test')).toBe(false)
    })

    it('returns true for exact grep match patterns on first line', () => {
      expect(isGrepContentOutput('123:match content')).toBe(true)
    })

    it('returns true for grep context patterns on first line', () => {
      expect(isGrepContentOutput('456-context content')).toBe(true)
    })

    it('returns true if grep pattern appears within the first 5 lines', () => {
      const output = 'first line\nsecond line\n789:match content\nfourth line'
      expect(isGrepContentOutput(output)).toBe(true)
    })

    it('returns false if grep pattern only appears after the first 5 lines', () => {
      const output = '1\n2\n3\n4\n5\n789:match content\n7'
      expect(isGrepContentOutput(output)).toBe(false)
    })
  })

  describe('performance and memory', () => {
    it('performs in sub-milliseconds on massive non-grep inputs (avoiding split heap overhead)', () => {
      // Create a massive string (200,000+ lines of text)
      // A typical split('\n') would take 20-50ms+ and allocate tons of memory
      const lines = Array.from({ length: 200000 }, (_, i) => `this is line number ${i} which has standard text length and content`)
      const massiveInput = lines.join('\n')

      const start = performance.now()
      const result = isGrepContentOutput(massiveInput)
      const duration = performance.now() - start

      expect(result).toBe(false)
      // Expect the check to be extremely fast (typically < 0.2ms)
      expect(duration).toBeLessThan(5.0) // 5ms buffer to account for CPU variance on test runner
    })

    it('performs in sub-milliseconds on massive inputs with grep pattern early on', () => {
      const lines = Array.from({ length: 200000 }, (_, i) => i === 2 ? '42:matched pattern' : `this is line number ${i}`)
      const massiveInput = lines.join('\n')

      const start = performance.now()
      const result = isGrepContentOutput(massiveInput)
      const duration = performance.now() - start

      expect(result).toBe(true)
      expect(duration).toBeLessThan(5.0)
    })
  })
})
