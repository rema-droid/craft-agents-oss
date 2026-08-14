import { describe, expect, it, mock } from 'bun:test'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'
import { registerSystemCoreHandlers } from './system'
import { homedir } from 'os'
import { join } from 'path'

// Mock the workspace configuration to simulate local and remote workspaces
mock.module('@craft-agent/shared/config', () => {
  return {
    getWorkspaceByNameOrId: (id: string) => {
      if (id === 'remote-workspace') {
        return { id: 'remote-workspace', remoteServer: 'http://some-server' }
      }
      return { id: 'local-workspace' }
    },
    getGitBashPath: () => null,
    setGitBashPath: () => {},
    clearGitBashPath: () => {},
  }
})

function createTestHarness() {
  const handlers = new Map<string, HandlerFn>()

  const server: RpcServer = {
    handle(channel, handler) {
      handlers.set(channel, handler)
    },
    push() {},
    async invokeClient() {
      return undefined
    },
  }

  const deps: HandlerDeps = {
    sessionManager: {} as HandlerDeps['sessionManager'],
    oauthFlowStore: {} as HandlerDeps['oauthFlowStore'],
    platform: {
      appRootPath: '/',
      resourcesPath: '/',
      isPackaged: false,
      appVersion: '0.0.0-test',
      isDebugMode: true,
      logger: {
        info: () => {},
        warn: () => {},
        error: () => {},
        debug: () => {},
      },
      imageProcessor: {
        getMetadata: async () => null,
        process: async () => Buffer.from(''),
      },
    },
  }

  registerSystemCoreHandlers(server, deps)

  const getBranch = handlers.get(RPC_CHANNELS.git.GET_BRANCH)
  if (!getBranch) {
    throw new Error('GET_BRANCH handler not registered')
  }

  return { getBranch }
}

describe('registerSystemCoreHandlers GET_BRANCH', () => {
  it('throws an error if working with a remote workspace', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'remote-workspace',
      webContentsId: 101,
    }

    await expect(getBranch(ctx, homedir())).rejects.toThrow(
      'Get git branch is not available for remote workspaces'
    )
  })

  it('throws an error if path traversal is attempted (outside allowed base dirs)', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-workspace',
      webContentsId: 101,
    }

    // Try accessing a path that is not in homedir or tmpdir, e.g., on Unix `/etc`
    // Or relative path escaping allowed directories
    const dangerousPath = process.platform === 'win32' ? 'C:\\Windows\\System32' : '/etc'

    await expect(getBranch(ctx, dangerousPath)).rejects.toThrow(
      'Access denied: file path is outside allowed directories'
    )
  })

  it('runs git rev-parse on a local workspace inside homedir', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-workspace',
      webContentsId: 101,
    }

    // A valid path within homedir, but not a git repository
    const nonGitPath = join(homedir(), 'some-non-existent-git-folder-123')

    // It should handle the non-git repository gracefully and return null
    // rather than throwing the path-traversal error (as it is inside homedir)
    const result = await getBranch(ctx, nonGitPath)
    expect(result).toBeNull()
  })
})
