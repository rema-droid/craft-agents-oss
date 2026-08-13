import { describe, expect, it, mock } from 'bun:test'
import { join } from 'path'
import { homedir } from 'os'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'

// Set up mocks before importing registerSystemCoreHandlers
const mockExecSync = mock((...args: any[]) => {
  const options = args[1]
  if (options?.cwd?.includes('valid-git-repo')) {
    return 'main'
  }
  throw new Error('not a git repository')
})

mock.module('child_process', () => ({
  execSync: mockExecSync
}))

const mockGetWorkspaceByNameOrId = mock((id: string) => {
  if (id === 'ws-remote') {
    return { remoteServer: 'https://remote.server' }
  }
  return { remoteServer: null } // local workspace
})

mock.module('@craft-agent/shared/config', () => ({
  getWorkspaceByNameOrId: mockGetWorkspaceByNameOrId,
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

describe('git.GET_BRANCH RPC Handler', () => {
  it('returns branch name when path is valid and within allowed directories', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'ws-local',
      webContentsId: 101,
    }

    const testDir = join(homedir(), 'valid-git-repo')
    const branch = await getBranch(ctx, testDir)
    expect(branch).toBe('main')
  })

  it('returns null when it is not a git repository', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'ws-local',
      webContentsId: 101,
    }

    const testDir = join(homedir(), 'not-a-git-repo')
    const branch = await getBranch(ctx, testDir)
    expect(branch).toBeNull()
  })

  it('rejects when workspace is remote', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'ws-remote',
      webContentsId: 101,
    }

    const testDir = join(homedir(), 'valid-git-repo')
    await expect(getBranch(ctx, testDir)).rejects.toThrow(
      'Git branch info is not available for remote workspaces'
    )
  })

  it('rejects path traversal or access outside allowed directories', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'ws-local',
      webContentsId: 101,
    }

    // A path clearly outside of home or tmp, which should be blocked by validateFilePath
    const testDir = '/etc'
    await expect(getBranch(ctx, testDir)).rejects.toThrow(
      'Access denied: file path is outside allowed directories'
    )
  })
})
