import { describe, expect, test, mock } from 'bun:test'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { TurnCardActionsMenu } from '../TurnCardActionsMenu'

describe('TurnCardActionsMenu', () => {
  test('returns null when no callbacks are provided', () => {
    const html = renderToStaticMarkup(<TurnCardActionsMenu />)
    expect(html).toBe('')
  })

  test('renders semantic button trigger with ARIA attributes when callbacks are provided', () => {
    const onOpenDetails = mock(() => {})
    const html = renderToStaticMarkup(
      <TurnCardActionsMenu onOpenDetails={onOpenDetails} />
    )

    expect(html).toContain('<button')
    expect(html).toContain('type="button"')
    expect(html).toContain('aria-label="More options"')
    expect(html).toContain('aria-haspopup="true"')
    expect(html).toContain('aria-expanded="false"')
  })
})
