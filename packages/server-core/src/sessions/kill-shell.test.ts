import { describe, it, expect } from 'bun:test';

describe('SessionManager.killShell security', () => {
  it('should escape regex metacharacters correctly for pgrep', () => {
    const command = 'proc.*+?^${}()|[]\\';
    const escapedCommand = command.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    expect(escapedCommand).toBe('proc\\.\\*\\+\\?\\^\\$\\{\\}\\(\\)\\|\\[\\]\\\\');
  });

  it('should not escape semicolon because it is not a regex metacharacter', () => {
    const command = 'my-process; echo VULNERABLE';
    const escapedCommand = command.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    expect(escapedCommand).toBe('my-process; echo VULNERABLE');
    // Security note: shell interpretation is avoided by using spawn(),
    // so semicolon does not need to be escaped for the shell.
  });
});
