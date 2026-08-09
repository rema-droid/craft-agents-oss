import { describe, expect, it, mock } from 'bun:test'
import { resolve } from 'path'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'

// Mock the workspace configuration
mock.module('@craft-agent/shared/config', () => ({
  getWorkspaceByNameOrId: (id: string) => {
    if (id === 'ws-remote') {
      return { remoteServer: 'http://remote' }
    }
    return { rootPath: '/allowed/workspace' }
  },
  getGitBashPath: () => null,
  setGitBashPath: () => {},
  clearGitBashPath: () => {},
}))

// Mock file path validation handler
mock.module('@craft-agent/server-core/handlers', () => ({
  validateFilePath: async (path: string) => {
    if (path.includes('outside') || path.includes('..') || path.includes('.ssh')) {
      throw new Error('Access denied: file path is outside allowed directories')
    }
    return path
  },
  sanitizeFilename: (name: string) => name,
}))

// Mock git bash path detection
mock.module('@craft-agent/server-core/services', () => ({
  isUsableGitBashPath: async () => true,
  validateGitBashPath: async (path: string) => ({ valid: true, path }),
}))

// Mock execSync to control git behavior
const execMock = mock((cmd: string) => {
  if (cmd === 'git rev-parse --abbrev-ref HEAD') {
    return 'main\n'
  }
  throw new Error('Command failed')
})
mock.module('child_process', () => ({
  execSync: execMock,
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
    workspaceId: overrides?.workspaceId ?? 'ws-1',
    webContentsId: 101,
  }

  return { getBranch, ctx }
}

describe('registerSystemCoreHandlers GET_BRANCH', () => {
  it('successfully returns the branch name for a valid local workspace path', async () => {
    const { getBranch, ctx } = createTestHarness()
    const result = await getBranch(ctx, '/allowed/workspace')
    expect(result).toBe('main')
    expect(execMock).toHaveBeenCalled()
  })

  it('rejects remote workspaces via assertLocalWorkspace', async () => {
    const { getBranch, ctx } = createTestHarness({ workspaceId: 'ws-remote' })
    await expect(getBranch(ctx, '/allowed/workspace')).rejects.toThrow(
      'Get git branch is not available for remote workspaces'
    )
  })

  it('rejects directories outside of allowed directories', async () => {
    const { getBranch, ctx } = createTestHarness()
    await expect(getBranch(ctx, '/outside/workspace')).rejects.toThrow(
      'Access denied: file path is outside allowed directories'
    )
  })

  it('rejects path traversal patterns in directory paths', async () => {
    const { getBranch, ctx } = createTestHarness()
    await expect(getBranch(ctx, '/allowed/workspace/../../outside')).rejects.toThrow(
      'Access denied: file path is outside allowed directories'
    )
  })
})
