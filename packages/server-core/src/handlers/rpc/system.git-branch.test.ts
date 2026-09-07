import { describe, expect, it, mock } from 'bun:test'
import { resolve } from 'path'
import { homedir } from 'os'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'

mock.module('@craft-agent/shared/config', () => ({
  getWorkspaceByNameOrId: (id: string) => {
    if (id === 'remote-ws') {
      return { id: 'remote-ws', remoteServer: { url: 'https://example.com' } }
    }
    if (id === 'local-ws') {
      return { id: 'local-ws', path: '/local/path' }
    }
    return null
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
    throw new Error('GET_BRANCH handler not registered')
  }

  const ctx: RequestContext = {
    clientId: 'client-1',
    workspaceId: overrides?.workspaceId ?? 'local-ws',
    webContentsId: 101,
  }

  return { getBranch, ctx }
}

describe('registerSystemCoreHandlers GIT_GET_BRANCH', () => {
  it('succeeds or returns null for valid local workspace directories', async () => {
    const { getBranch, ctx } = createTestHarness({ workspaceId: 'local-ws' })

    const result = await getBranch(ctx, process.cwd())
    expect(result === null || typeof result === 'string').toBe(true)
  })

  it('rejects execution when workspace is remote', async () => {
    const { getBranch, ctx } = createTestHarness({ workspaceId: 'remote-ws' })

    await expect(getBranch(ctx, process.cwd())).rejects.toThrow(
      'Get git branch is not available for remote workspaces'
    )
  })

  it('blocks path traversal and restricted path execution', async () => {
    const { getBranch, ctx } = createTestHarness({ workspaceId: 'local-ws' })

    const res1 = await getBranch(ctx, '/etc/passwd')
    expect(res1).toBeNull()

    const res2 = await getBranch(ctx, resolve(homedir(), '.ssh'))
    expect(res2).toBeNull()
  })
})
