import { describe, test, expect } from 'bun:test'

/**
 * Re-exports/tests the extraction logic used by TableOfContents
 */

function parseTableOfContentsHeadings(content: string) {
  const lines = content.split('\n')
  const extracted: Array<{ text: string; level: number; line: number }> = []
  let min = Infinity

  lines.forEach((line, index) => {
    const match = line.match(/^(#{1,6})\s+(.+)$/)
    if (match) {
      const level = match[1].length
      if (level < min) min = level
      extracted.push({
        text: match[2].trim(),
        level,
        line: index + 1,
      })
    }
  })

  return {
    headings: extracted,
    minLevel: min === Infinity ? 1 : min,
  }
}

describe('TableOfContents heading extraction & minLevel optimization', () => {
  test('extracts headings and tracks correct minLevel in single pass', () => {
    const markdown = [
      '# Document Title',
      'Some intro text...',
      '## Subheading 1',
      '### Sub-subheading',
      '## Subheading 2',
    ].join('\n')

    const result = parseTableOfContentsHeadings(markdown)

    expect(result.headings).toHaveLength(4)
    expect(result.headings[0]).toEqual({ text: 'Document Title', level: 1, line: 1 })
    expect(result.headings[1]).toEqual({ text: 'Subheading 1', level: 2, line: 3 })
    expect(result.headings[2]).toEqual({ text: 'Sub-subheading', level: 3, line: 4 })
    expect(result.headings[3]).toEqual({ text: 'Subheading 2', level: 2, line: 5 })

    expect(result.minLevel).toBe(1)
  })

  test('computes relative minLevel correctly when starting from h2 or h3', () => {
    const markdown = [
      '## Section 1',
      '### Subsection A',
      '### Subsection B',
    ].join('\n')

    const result = parseTableOfContentsHeadings(markdown)

    expect(result.headings).toHaveLength(3)
    expect(result.minLevel).toBe(2)
  })

  test('returns minLevel 1 when no headings are present', () => {
    const markdown = 'Just plain text without any markdown headings.'

    const result = parseTableOfContentsHeadings(markdown)

    expect(result.headings).toHaveLength(0)
    expect(result.minLevel).toBe(1)
  })
})
