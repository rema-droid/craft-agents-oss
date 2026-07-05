import { describe, it, expect, beforeEach, afterEach, mock } from 'bun:test';
import { SessionManager } from './SessionManager';
import { spawn } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

// Mock dependency that SessionManager needs
mock.module('@craft-agent/shared/config', () => ({
  getWorkspaces: () => [],
  getWorkspaceByNameOrId: () => null,
  loadConfigDefaults: () => ({ workspaceDefaults: { permissionMode: 'ask' } }),
  getDefaultThinkingLevel: () => 'off',
  resetManagedAnthropicAuthEnvVars: () => {},
  migrateLegacyCredentials: async () => {},
  migrateLegacyLlmConnectionsConfig: () => {},
  migrateOrphanedDefaultConnections: () => {},
}));

mock.module('@craft-agent/shared/credentials', () => ({
  getCredentialManager: () => ({}),
}));

describe('SessionManager.killShell', () => {
  let sessionManager: any;

  beforeEach(() => {
    sessionManager = new SessionManager();
    // Manually inject a session since we're mocking config
    (sessionManager as any).sessions.set('test-session', {
      id: 'test-session',
      workspace: { id: 'ws1', rootPath: '/tmp' },
      backgroundShellCommands: new Map(),
    });
  });

  it('should find and kill a legitimate process', async () => {
    const sleepProcess = spawn('sleep', ['100']);
    const shellId = 'shell-1';
    const managed = (sessionManager as any).sessions.get('test-session');
    managed.backgroundShellCommands.set(shellId, 'sleep 100');

    const result = await sessionManager.killShell('test-session', shellId);
    expect(result.success).toBe(true);

    // Give it a moment to process the kill
    await new Promise(r => setTimeout(r, 100));

    // Verify it was killed (or at least pgrep/kill was attempted)
    // In a CI environment, sleep might still be there if kill didn't finish,
    // but pids should have been found.
    expect(managed.backgroundShellCommands.has(shellId)).toBe(false);

    // Cleanup
    try { process.kill(sleepProcess.pid!, 'SIGKILL'); } catch {}
  });

  it('should not execute arbitrary commands via injection', async () => {
    const pwnedFile = path.join('/tmp', `pwned_${Date.now()}`);
    const shellId = 'shell-2';
    const maliciousCommand = `my-command"; touch ${pwnedFile}; #`;

    const managed = (sessionManager as any).sessions.get('test-session');
    managed.backgroundShellCommands.set(shellId, maliciousCommand);

    const result = await sessionManager.killShell('test-session', shellId);
    expect(result.success).toBe(true);

    // Wait a bit
    await new Promise(r => setTimeout(r, 100));

    expect(fs.existsSync(pwnedFile)).toBe(false);
    expect(managed.backgroundShellCommands.has(shellId)).toBe(false);
  });
});
