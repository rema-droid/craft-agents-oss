import { expect, test, describe } from 'bun:test'
import { isGrepContentOutput } from './ansi-parser'

describe('isGrepContentOutput performance & correctness', () => {
  test('correctness: matches valid grep content outputs', () => {
    expect(isGrepContentOutput('123:match\n124-context')).toBe(true)
    expect(isGrepContentOutput('123-context\n124-context')).toBe(true)
    expect(isGrepContentOutput('normal line 1\nnormal line 2')).toBe(false)
    expect(isGrepContentOutput('123:match')).toBe(true)
    expect(isGrepContentOutput('')).toBe(false)
  })

  test('performance: processes huge output in sub-millisecond time', () => {
    // 200,000 lines of text
    const lines = Array.from({ length: 200000 }, (_, i) => `line content ${i}`)
    const hugeText = lines.join('\n')

    const start = performance.now()
    const result = isGrepContentOutput(hugeText)
    const end = performance.now()

    expect(result).toBe(false)
    const duration = end - start
    console.log(`Duration for 200,000 lines: ${duration.toFixed(4)}ms`)
    // The optimized version should take < 1ms, whereas split() on 200k lines takes ~50ms+
    expect(duration).toBeLessThan(15) // highly conservative limit
  })
})
