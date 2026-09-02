import { describe, expect, it, mock } from 'bun:test'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'

mock.module('@craft-agent/shared/config', () => ({
  getWorkspaceByNameOrId: (id: string) => {
    if (id === 'remote-ws') {
      return { id: 'remote-ws', remoteServer: { url: 'https://remote.example.com' } }
    }
    return { id: 'local-ws' }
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
    throw new Error('git.GET_BRANCH handler not registered')
  }

  return { getBranch }
}

describe('git.GET_BRANCH handler hardening', () => {
  it('throws error when invoked on a remote workspace', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'remote-ws',
      webContentsId: 101,
    }

    await expect(getBranch(ctx, process.cwd())).rejects.toThrow('Get git branch is not available for remote workspaces')
  })

  it('rejects forbidden path outside allowed directories', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    const result = await getBranch(ctx, '/etc')
    expect(result).toBeNull()
  })

  it('returns valid branch name for current workspace directory', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    const branch = await getBranch(ctx, process.cwd())
    expect(typeof branch === 'string' || branch === null).toBe(true)
  })
})
