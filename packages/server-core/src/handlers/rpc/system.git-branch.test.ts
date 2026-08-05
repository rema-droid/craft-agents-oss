import { describe, expect, it, mock } from 'bun:test'
import { join } from 'path'
import { tmpdir } from 'os'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'

// Mock getWorkspaceByNameOrId from shared config module
mock.module('@craft-agent/shared/config', () => ({
  getWorkspaceByNameOrId: (id: string) => {
    if (id === 'local-ws') {
      return { id: 'local-ws', rootPath: join(tmpdir(), 'local-ws'), remoteServer: false }
    }
    if (id === 'remote-ws') {
      return { id: 'remote-ws', rootPath: join(tmpdir(), 'remote-ws'), remoteServer: true }
    }
    return null
  },
  getGitBashPath: () => null,
  setGitBashPath: () => {},
  clearGitBashPath: () => {},
}))

import { registerSystemCoreHandlers } from './system'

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
  it('throws when workspace is remote', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'remote-ws',
      webContentsId: 101,
    }

    const testPath = join(tmpdir(), 'remote-ws')
    await expect(getBranch(ctx, testPath)).rejects.toThrow(
      'Get git branch is not available for remote workspaces'
    )
  })

  it('throws when workspace context is missing', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: null,
      webContentsId: 101,
    }

    const testPath = join(tmpdir(), 'local-ws')
    await expect(getBranch(ctx, testPath)).rejects.toThrow(
      'Get git branch requires an active workspace context'
    )
  })

  it('throws when path is outside allowed directories (path traversal / access denied)', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    // On Linux/macOS, /etc is outside tmp and home directories
    const unsafePath = process.platform === 'win32' ? 'C:\\Windows\\System32' : '/etc/pam.d'
    await expect(getBranch(ctx, unsafePath)).rejects.toThrow(
      'Access denied: file path is outside allowed directories'
    )
  })

  it('attempts to execute git rev-parse for valid local workspace and safe path', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    const testPath = join(tmpdir(), 'local-ws')
    // Should fail executing git commands because it's not a real git repo, but should not throw validation error
    const result = await getBranch(ctx, testPath)
    expect(result).toBeNull()
  })
})
