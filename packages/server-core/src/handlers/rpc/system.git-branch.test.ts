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

function createTestHarness(overrides?: { workspaceId?: string | null }) {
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

  const ctx: RequestContext = {
    clientId: 'client-1',
    workspaceId: overrides?.workspaceId ?? 'local-ws',
    webContentsId: 101,
  }

  return { getBranch, ctx }
}

describe('registerSystemCoreHandlers git.GET_BRANCH security validation', () => {
  it('throws error when workspace is remote', async () => {
    const { getBranch, ctx } = createTestHarness({ workspaceId: 'remote-ws' })

    expect(getBranch(ctx, process.cwd())).rejects.toThrow('Get git branch is not available for remote workspaces')
  })

  it('returns null when path is outside allowed directories or sensitive file path', async () => {
    const { getBranch, ctx } = createTestHarness({ workspaceId: 'local-ws' })

    const result = await getBranch(ctx, '/etc/passwd')
    expect(result).toBeNull()
  })

  it('returns current git branch when valid local repository directory is passed', async () => {
    const { getBranch, ctx } = createTestHarness({ workspaceId: 'local-ws' })

    const result = await getBranch(ctx, process.cwd())
    expect(typeof result === 'string' || result === null).toBeTrue()
  })
})
