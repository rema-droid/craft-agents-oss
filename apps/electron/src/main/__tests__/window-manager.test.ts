/**
 * Tests for WindowManager URL navigation safety.
 */

import { describe, it, expect, mock } from 'bun:test'

mock.module('electron', () => ({
  BrowserWindow: class {},
  Menu: { buildFromTemplate: () => ({ popup: () => {} }) },
  nativeTheme: { shouldUseDarkColors: false },
  shell: { openExternal: mock(async () => {}) },
  app: { isPackaged: false },
}))

mock.module('../logger', () => ({
  windowLog: { info: () => {}, warn: () => {}, error: () => {} },
}))

const { isSafeExternalUrl } = await import('../window-manager')

describe('WindowManager external URL validation', () => {
  it('allows http and https URLs', () => {
    expect(isSafeExternalUrl('http://example.com')).toBe(true)
    expect(isSafeExternalUrl('https://example.com/path?query=1')).toBe(true)
  })

  it('allows mailto, craftdocs, and craftagents custom schemes', () => {
    expect(isSafeExternalUrl('mailto:user@example.com')).toBe(true)
    expect(isSafeExternalUrl('craftdocs://doc/123')).toBe(true)
    expect(isSafeExternalUrl('craftagents://action/settings')).toBe(true)
  })

  it('rejects unsafe schemes', () => {
    expect(isSafeExternalUrl('file:///etc/passwd')).toBe(false)
    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false)
    expect(isSafeExternalUrl('data:text/html,<h1>hello</h1>')).toBe(false)
    expect(isSafeExternalUrl('smb://server/share')).toBe(false)
    expect(isSafeExternalUrl('ftp://example.com')).toBe(false)
  })

  it('handles malformed URLs gracefully', () => {
    expect(isSafeExternalUrl('')).toBe(false)
    expect(isSafeExternalUrl('not a url')).toBe(false)
    expect(isSafeExternalUrl('http://')).toBe(false)
  })
})
