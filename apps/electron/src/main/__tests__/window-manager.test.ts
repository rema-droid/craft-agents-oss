import { describe, it, expect, mock } from 'bun:test'

mock.module('electron', () => ({
  BrowserWindow: class {},
  shell: { openExternal: async () => {} },
  nativeTheme: { on: () => {}, removeListener: () => {}, shouldUseDarkColors: false },
  Menu: { buildFromTemplate: () => ({ popup: () => {} }) },
  app: { isPackaged: false },
}))

mock.module('../logger', () => ({
  windowLog: { info: () => {}, warn: () => {}, error: () => {} },
}))

const { isSafeExternalUrl } = await import('../window-manager')

describe('WindowManager external URL validation', () => {
  it('allows safe web and custom protocols', () => {
    expect(isSafeExternalUrl('http://example.com')).toBe(true)
    expect(isSafeExternalUrl('https://example.com/path?query=1')).toBe(true)
    expect(isSafeExternalUrl('mailto:user@example.com')).toBe(true)
    expect(isSafeExternalUrl('craftdocs://doc/123')).toBe(true)
    expect(isSafeExternalUrl('craftagents://action/test')).toBe(true)
  })

  it('rejects unsafe protocols and malformed URLs', () => {
    expect(isSafeExternalUrl('file:///etc/passwd')).toBe(false)
    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false)
    expect(isSafeExternalUrl('data:text/html,<script>alert(1)</script>')).toBe(false)
    expect(isSafeExternalUrl('vbscript:msgbox(1)')).toBe(false)
    expect(isSafeExternalUrl('shell:Startup')).toBe(false)
    expect(isSafeExternalUrl('smb://server/share')).toBe(false)
    expect(isSafeExternalUrl('not-a-valid-url')).toBe(false)
    expect(isSafeExternalUrl('')).toBe(false)
  })
})
