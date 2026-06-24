import { describe, it, expect, spyOn, afterEach } from 'bun:test';
import { validateStdioMcpConnection } from '../src/mcp/validation.ts';
import * as childProcess from 'child_process';
import { EventEmitter } from 'events';

describe('validateStdioMcpConnection environment filtering', () => {
  afterEach(() => {
    // Restore all mocks
    spyOn(childProcess, 'spawn').mockRestore();
  });

  it('filters sensitive environment variables when spawning MCP server', async () => {
    // Setup environment
    process.env.OPENROUTER_API_KEY = 'should-be-blocked';
    process.env.CRAFT_SERVER_TOKEN = 'also-blocked';
    process.env.SAFE_VAR = 'should-stay';

    // Mock spawn
    const mockChild = new EventEmitter() as any;
    mockChild.stdin = new EventEmitter();
    mockChild.stdout = new EventEmitter();
    mockChild.stderr = new EventEmitter();
    mockChild.kill = () => { mockChild.killed = true; };
    mockChild.exitCode = null;

    const spawnSpy = spyOn(childProcess, 'spawn').mockImplementation((_cmd, _args, options) => {
      // Capture the env passed to the first spawn (health check / process launch)
      const spawnedEnv = options?.env as any;

      expect(spawnedEnv.SAFE_VAR).toBe('should-stay');
      expect(spawnedEnv.OPENROUTER_API_KEY).toBeUndefined();
      expect(spawnedEnv.CRAFT_SERVER_TOKEN).toBeUndefined();

      // We don't need the rest of the validation to succeed for this test
      setTimeout(() => {
        mockChild.emit('error', new Error('Mock abort after env check'));
      }, 10);

      return mockChild;
    });

    try {
      await validateStdioMcpConnection({
        command: 'mock-cmd',
        args: [],
        env: { CUSTOM_VAR: 'custom-val' }
      });
    } catch (e) {
      // Expected error from mock abort
    }

    expect(spawnSpy).toHaveBeenCalled();

    // Cleanup
    delete process.env.OPENROUTER_API_KEY;
    delete process.env.CRAFT_SERVER_TOKEN;
    delete process.env.SAFE_VAR;
  });
});
