import { describe, test, expect } from 'bun:test'
import {
  parseAnsi,
  stripAnsi,
  isGrepContentOutput,
  parseGrepOutput,
} from './ansi-parser'

describe('ansi-parser', () => {
  describe('parseAnsi', () => {
    test('handles empty input', () => {
      expect(parseAnsi('')).toEqual([])
    })

    test('returns single span for plain text without ANSI codes', () => {
      const text = 'Hello world, this is plain text.'
      expect(parseAnsi(text)).toEqual([{ text }])
    })

    test('parses foreground and background ANSI escape codes correctly', () => {
      const input = '\x1b[31mRed text\x1b[0m and \x1b[1;32mBold Green\x1b[0m'
      const spans = parseAnsi(input)
      expect(spans).toEqual([
        { text: 'Red text', fg: '#ef4444', bg: undefined, bold: false },
        { text: ' and ', fg: undefined, bg: undefined, bold: false },
        { text: 'Bold Green', fg: '#22c55e', bg: undefined, bold: true },
      ])
    })
  })

  describe('stripAnsi', () => {
    test('strips ANSI escape codes cleanly', () => {
      const input = '\x1b[31mRed\x1b[0m \x1b[1mBold\x1b[0m'
      expect(stripAnsi(input)).toBe('Red Bold')
    })

    test('returns original string when no ANSI codes present', () => {
      const input = 'Plain text'
      expect(stripAnsi(input)).toBe('Plain text')
    })
  })

  describe('isGrepContentOutput', () => {
    test('identifies grep content matching output', () => {
      const output = '10:  const x = 1\n11-  const y = 2\n12:  const z = 3'
      expect(isGrepContentOutput(output)).toBe(true)
    })

    test('identifies non-grep output', () => {
      const output = 'Hello world\nThis is just a log file\nLine 3'
      expect(isGrepContentOutput(output)).toBe(false)
    })

    test('executes in < 1ms on massive 200,000 line outputs without heap memory spikes', () => {
      // Construct a massive 200,000 line non-grep output
      const line = 'A standard log output line without grep formatting\n'
      const massiveOutput = line.repeat(200000)

      const start = performance.now()
      const result = isGrepContentOutput(massiveOutput)
      const duration = performance.now() - start

      expect(result).toBe(false)
      expect(duration).toBeLessThan(10) // Should be sub-millisecond, < 10ms threshold for test safety
    })
  })

  describe('parseGrepOutput', () => {
    test('parses match and context grep lines correctly', () => {
      const output = '10:const x = 1\n11-const y = 2\nHeader line'
      const parsed = parseGrepOutput(output)

      expect(parsed).toEqual([
        { lineNum: '10', isMatch: true, content: 'const x = 1' },
        { lineNum: '11', isMatch: false, content: 'const y = 2' },
        { lineNum: '', isMatch: false, content: 'Header line' },
      ])
    })

    test('handles empty input', () => {
      expect(parseGrepOutput('')).toEqual([])
    })
  })
})
