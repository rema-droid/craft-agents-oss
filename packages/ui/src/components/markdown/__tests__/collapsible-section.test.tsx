import { describe, expect, test, mock } from 'bun:test'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { CollapsibleSection } from '../CollapsibleSection'

describe('CollapsibleSection accessibility', () => {
  test('renders role="button", tabIndex=0, and aria-expanded when section has content', () => {
    const onToggle = mock(() => {})
    const html = renderToStaticMarkup(
      <CollapsibleSection
        sectionId="section-1"
        headingLevel={2}
        isCollapsed={false}
        onToggle={onToggle}
      >
        <h2>Test Section</h2>
        <p>Section content goes here.</p>
      </CollapsibleSection>
    )

    expect(html).toContain('role="button"')
    expect(html).toContain('tabindex="0"')
    expect(html).toContain('aria-expanded="true"')
  })

  test('renders aria-expanded="false" when collapsed', () => {
    const onToggle = mock(() => {})
    const html = renderToStaticMarkup(
      <CollapsibleSection
        sectionId="section-1"
        headingLevel={2}
        isCollapsed={true}
        onToggle={onToggle}
      >
        <h2>Test Section</h2>
        <p>Section content goes here.</p>
      </CollapsibleSection>
    )

    expect(html).toContain('role="button"')
    expect(html).toContain('tabindex="0"')
    expect(html).toContain('aria-expanded="false"')
  })

  test('does not render role="button" or tabIndex when section has no content', () => {
    const onToggle = mock(() => {})
    const html = renderToStaticMarkup(
      <CollapsibleSection
        sectionId="section-empty"
        headingLevel={2}
        isCollapsed={false}
        onToggle={onToggle}
      >
        <h2>Empty Section</h2>
      </CollapsibleSection>
    )

    expect(html).not.toContain('role="button"')
    expect(html).not.toContain('tabindex')
    expect(html).not.toContain('aria-expanded')
  })
})
