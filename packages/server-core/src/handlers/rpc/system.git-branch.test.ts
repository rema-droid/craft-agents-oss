import { describe, expect, it, mock } from 'bun:test'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import { homedir } from 'os'
import { join } from 'path'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'

// Mock getWorkspaceByNameOrId to return local/remote workspaces
mock.module('@craft-agent/shared/config', () => {
  return {
    getWorkspaceByNameOrId: (workspaceId: string) => {
      if (workspaceId === 'remote-ws') {
        return { id: 'remote-ws', name: 'Remote Workspace', remoteServer: { url: 'https://remote-server' } }
      }
      return { id: 'local-ws', name: 'Local Workspace' }
    },
    getGitBashPath: () => null,
    setGitBashPath: () => {},
    clearGitBashPath: () => {},
  }
})

// Mock validation services
mock.module('@craft-agent/server-core/services', () => {
  return {
    isUsableGitBashPath: async () => false,
    validateGitBashPath: async () => ({ valid: false, error: 'Not supported' }),
  }
})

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

describe('registerSystemCoreHandlers GET_BRANCH security checks', () => {
  it('allows execution on local workspaces with valid paths', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    const validPath = homedir()
    const result = await getBranch(ctx, validPath)
    expect(result).toBeNull() // It should return null instead of throwing.
  })

  it('rejects execution on remote workspaces', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'remote-ws',
      webContentsId: 101,
    }

    const path = homedir()
    await expect(getBranch(ctx, path)).rejects.toThrow(
      'Get git branch is not available for remote workspaces'
    )
  })

  it('rejects path traversal / invalid directories before executing git', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    const invalidPath = '/etc'
    await expect(getBranch(ctx, invalidPath)).rejects.toThrow(
      'Access denied: file path is outside allowed directories'
    )
  })

  it('rejects sensitive paths even if within homedir', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    const sensitivePath = join(homedir(), '.ssh', 'id_rsa')
    await expect(getBranch(ctx, sensitivePath)).rejects.toThrow(
      'Access denied: cannot read sensitive files'
    )
  })
})
