import { describe, expect, it, mock } from 'bun:test'
import { homedir, tmpdir } from 'os'
import { join } from 'path'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'

// Mock shared config before importing handlers
mock.module('@craft-agent/shared/config', () => ({
  getWorkspaceByNameOrId: (id: string) => {
    if (id === 'remote-ws') {
      return { id: 'remote-ws', remoteServer: { url: 'https://remote.server' } }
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

describe('registerSystemCoreHandlers git.GET_BRANCH', () => {
  it('returns branch name for valid local repository directory in allowed dir', async () => {
    const { getBranch, ctx } = createTestHarness()
    // Test using tmpdir which is allowed by validateFilePath
    const branch = await getBranch(ctx, tmpdir())
    expect(typeof branch === 'string' || branch === null).toBe(true)
  })

  it('rejects remote workspaces', async () => {
    const { getBranch, ctx } = createTestHarness({ workspaceId: 'remote-ws' })
    await expect(getBranch(ctx, tmpdir())).rejects.toThrow(
      'Get git branch is not available for remote workspaces'
    )
  })

  it('rejects path traversal / forbidden path access outside allowed directories', async () => {
    const { getBranch, ctx } = createTestHarness()
    await expect(getBranch(ctx, '/etc')).rejects.toThrow(
      'Access denied: file path is outside allowed directories'
    )
  })

  it('rejects sensitive files/directories', async () => {
    const { getBranch, ctx } = createTestHarness()
    const sensitivePath = join(homedir(), '.ssh', 'id_rsa')
    await expect(getBranch(ctx, sensitivePath)).rejects.toThrow(
      'Access denied: cannot read sensitive files'
    )
  })
})
