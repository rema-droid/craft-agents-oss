import { describe, expect, it, mock } from 'bun:test'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'

// Set up mocks before importing the modules under test
mock.module('@craft-agent/shared/config', () => ({
  getWorkspaceByNameOrId: (id: string) => {
    if (id === 'ws-remote') {
      return { id: 'ws-remote', name: 'Remote Workspace', rootPath: '/remote', remoteServer: 'http://remote:3000' }
    }
    return { id: 'ws-local', name: 'Local Workspace', rootPath: '/local' }
  },
  getGitBashPath: () => null,
  setGitBashPath: () => {},
  clearGitBashPath: () => {},
}))

let shouldBlockPath = false
mock.module('@craft-agent/server-core/handlers', () => ({
  validateFilePath: async (path: string) => {
    if (shouldBlockPath || path.includes('sensitive') || path.includes('..')) {
      throw new Error('Access denied: file path is outside allowed directories')
    }
    return path
  },
  assertLocalWorkspace: (ctx: { workspaceId: string | null }, action: string) => {
    if (ctx.workspaceId === 'ws-remote') {
      throw new Error(`${action} is not available for remote workspaces`)
    }
  },
}))

let execSyncCwd: string | null = null
let execSyncCalled = false
mock.module('child_process', () => ({
  execSync: (command: string, options: any) => {
    execSyncCalled = true
    execSyncCwd = options?.cwd ?? null
    return 'main'
  },
}))

// Now import system handlers after setting up module mocks
import { registerSystemCoreHandlers } from './system'

function createTestHarness(overrides?: { workspaceId?: string | null }) {
  const handlers = new Map<string, HandlerFn>()
  const invokeClientCalls: any[] = []
  const pushCalls: any[] = []

  const server: RpcServer = {
    handle(channel, handler) {
      handlers.set(channel, handler)
    },
    push(channel, target, ...args) {
      pushCalls.push({ channel, target, args })
    },
    async invokeClient(clientId, channel, ...args) {
      invokeClientCalls.push({ clientId, channel, args })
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
    workspaceId: overrides?.workspaceId ?? 'ws-local',
    webContentsId: 101,
  }

  return { getBranch, ctx }
}

describe('registerSystemCoreHandlers git.GET_BRANCH', () => {
  it('successfully returns the branch for a valid local workspace path', async () => {
    const { getBranch, ctx } = createTestHarness()
    shouldBlockPath = false
    execSyncCalled = false
    execSyncCwd = null

    const result = await getBranch(ctx, '/local/repo')

    expect(result).toBe('main')
    expect(execSyncCalled).toBe(true)
    expect(execSyncCwd ?? '').toContain('repo')
  })

  it('rejects remote workspaces via assertLocalWorkspace', async () => {
    const { getBranch, ctx } = createTestHarness({ workspaceId: 'ws-remote' })
    shouldBlockPath = false
    execSyncCalled = false

    await expect(getBranch(ctx, '/remote/repo')).rejects.toThrow(
      'Get git branch is not available for remote workspaces'
    )
    expect(execSyncCalled).toBe(false)
  })

  it('rejects traversal or unauthorized paths via validateFilePath before execSync', async () => {
    const { getBranch, ctx } = createTestHarness()
    shouldBlockPath = true
    execSyncCalled = false

    await expect(getBranch(ctx, '/unauthorized/sensitive/repo')).rejects.toThrow(
      'Access denied: file path is outside allowed directories'
    )
    expect(execSyncCalled).toBe(false)
  })
})
