import { describe, expect, it, mock } from 'bun:test'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import { homedir } from 'os'
import { join } from 'path'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'

// Mock getWorkspaceByNameOrId to simulate local and remote workspaces
const mockGetWorkspaceByNameOrId = mock((id: string) => {
  if (id === 'ws-remote') {
    return { id: 'ws-remote', name: 'Remote Workspace', remoteServer: 'https://remote-server.com' }
  }
  if (id === 'ws-local') {
    return { id: 'ws-local', name: 'Local Workspace' }
  }
  return null
})

mock.module('@craft-agent/shared/config', () => ({
  getWorkspaceByNameOrId: mockGetWorkspaceByNameOrId,
  getGitBashPath: () => '/path/to/git/bash',
  setGitBashPath: () => {},
  clearGitBashPath: () => {},
}))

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

  const { registerSystemCoreHandlers } = require('./system')
  registerSystemCoreHandlers(server, deps)

  const getBranch = handlers.get(RPC_CHANNELS.git.GET_BRANCH)
  if (!getBranch) {
    throw new Error('GET_BRANCH handler not registered')
  }

  const ctx: RequestContext = {
    clientId: 'client-1',
    workspaceId: overrides !== undefined && 'workspaceId' in overrides ? overrides.workspaceId : 'ws-local',
    webContentsId: 101,
  }

  return { getBranch, ctx }
}

describe('git.GET_BRANCH dual-guard RPC security handler', () => {
  it('allows reading branch from allowed local home directory paths', async () => {
    const { getBranch, ctx } = createTestHarness({ workspaceId: 'ws-local' })

    const safePath = join(homedir(), 'some-git-repo')
    // We expect it to try running git and fail or catch (since some-git-repo doesn't exist, it returns null)
    // but crucially it should NOT throw a workspace or validateFilePath security error.
    const result = await getBranch(ctx, safePath)
    expect(result).toBeNull()
  })

  it('rejects access when workspaceId is missing context', async () => {
    const { getBranch, ctx } = createTestHarness({ workspaceId: null })

    const safePath = join(homedir(), 'some-git-repo')
    await expect(getBranch(ctx, safePath)).rejects.toThrow('Get git branch failed: missing workspace context')
  })

  it('rejects access on remote workspaces', async () => {
    const { getBranch, ctx } = createTestHarness({ workspaceId: 'ws-remote' })

    const safePath = join(homedir(), 'some-git-repo')
    await expect(getBranch(ctx, safePath)).rejects.toThrow('Get git branch is not available for remote workspaces')
  })

  it('rejects access to unauthorized directories (outside allowed directories)', async () => {
    const { getBranch, ctx } = createTestHarness({ workspaceId: 'ws-local' })

    const unauthorizedPath = '/etc'
    await expect(getBranch(ctx, unauthorizedPath)).rejects.toThrow(
      'Access denied: file path is outside allowed directories'
    )
  })

  it('rejects access to sensitive file patterns', async () => {
    const { getBranch, ctx } = createTestHarness({ workspaceId: 'ws-local' })

    const sensitivePath = join(homedir(), '.ssh', 'id_rsa')
    await expect(getBranch(ctx, sensitivePath)).rejects.toThrow('Access denied: cannot read sensitive files')
  })
})
