import { describe, expect, it, mock, beforeEach } from 'bun:test'
import { resolve } from 'path'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'
import { registerSystemCoreHandlers } from './system'
import { assertLocalWorkspace } from '../utils'

// Mock getWorkspaceByNameOrId
const mockGetWorkspaceByNameOrId = mock((id: string) => {
  if (id === 'local-ws') {
    return { id: 'local-ws', remoteServer: null, rootPath: '/mock/local' }
  }
  if (id === 'remote-ws') {
    return { id: 'remote-ws', remoteServer: 'https://remote.example.com', rootPath: '/mock/remote' }
  }
  return null
})

mock.module('@craft-agent/shared/config', () => ({
  getWorkspaceByNameOrId: mockGetWorkspaceByNameOrId,
}))

// Mock validateFilePath
const mockValidateFilePath = mock(async (path: string) => {
  if (path.includes('forbidden') || path.includes('sensitive')) {
    throw new Error('Access denied: file path is outside allowed directories')
  }
  return path
})

mock.module('@craft-agent/server-core/handlers', () => ({
  assertLocalWorkspace,
  validateFilePath: mockValidateFilePath,
}))

// Mock child_process.execSync
const mockExecSync = mock((command: string, options?: any) => {
  if (options?.cwd?.includes('not-a-repo')) {
    throw new Error('fatal: not a git repository')
  }
  return 'feature/secured-git'
})

mock.module('child_process', () => ({
  execSync: mockExecSync,
}))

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

describe('git.GET_BRANCH security & functionality tests', () => {
  beforeEach(() => {
    mockGetWorkspaceByNameOrId.mockClear()
    mockValidateFilePath.mockClear()
    mockExecSync.mockClear()
  })

  it('fails closed when workspaceId is missing in context', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: null,
      webContentsId: 101,
    }

    await expect(getBranch(ctx, '/some/path')).rejects.toThrow(
      'Get git branch is not available without workspace context'
    )
    expect(mockValidateFilePath).not.toHaveBeenCalled()
    expect(mockExecSync).not.toHaveBeenCalled()
  })

  it('fails closed when workspace is not found', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'invalid-ws',
      webContentsId: 101,
    }

    await expect(getBranch(ctx, '/some/path')).rejects.toThrow(
      'Get git branch is not available: workspace not found'
    )
    expect(mockValidateFilePath).not.toHaveBeenCalled()
    expect(mockExecSync).not.toHaveBeenCalled()
  })

  it('rejects remote workspaces', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'remote-ws',
      webContentsId: 101,
    }

    await expect(getBranch(ctx, '/some/path')).rejects.toThrow(
      'Get git branch is not available for remote workspaces'
    )
    expect(mockValidateFilePath).not.toHaveBeenCalled()
    expect(mockExecSync).not.toHaveBeenCalled()
  })

  it('rejects forbidden path validation', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    await expect(getBranch(ctx, '/forbidden/path')).rejects.toThrow(
      'Access denied: file path is outside allowed directories'
    )
    expect(mockValidateFilePath).toHaveBeenCalledWith(resolve('/forbidden/path'))
    expect(mockExecSync).not.toHaveBeenCalled()
  })

  it('returns branch successfully for valid local workspace and valid path', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    const branch = await getBranch(ctx, '/mock/local/my-repo')
    expect(branch).toBe('feature/secured-git')
    expect(mockValidateFilePath).toHaveBeenCalledWith(resolve('/mock/local/my-repo'))
    expect(mockExecSync).toHaveBeenCalledWith('git rev-parse --abbrev-ref HEAD', {
      cwd: resolve('/mock/local/my-repo'),
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe'],
      timeout: 5000,
    })
  })

  it('returns null if git command fails', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    const branch = await getBranch(ctx, '/mock/local/not-a-repo')
    expect(branch).toBeNull()
    expect(mockValidateFilePath).toHaveBeenCalledWith(resolve('/mock/local/not-a-repo'))
    expect(mockExecSync).toHaveBeenCalled()
  })
})
