import { mock, describe, it, expect, beforeEach, afterEach } from 'bun:test'
import { resolve, join } from 'path'
import { tmpdir } from 'os'
import { mkdtempSync, rmSync } from 'fs'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'
import { registerSystemCoreHandlers } from './system'

// Mock dependencies
let mockWorkspace: any = null
mock.module('@craft-agent/shared/config', () => ({
  getWorkspaceByNameOrId: () => mockWorkspace,
  getGitBashPath: () => null,
  setGitBashPath: () => {},
  clearGitBashPath: () => {},
}))

let mockExecSync = (_cmd: string, _options?: any): string => 'main'
mock.module('child_process', () => ({
  execSync: (cmd: string, options?: any) => mockExecSync(cmd, options)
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

describe('git.GET_BRANCH RPC handler', () => {
  let tempDir: string

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'git-branch-test-'))
    mockWorkspace = { id: 'local-ws', remoteServer: null }
    mockExecSync = () => 'main-branch'
  })

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true })
  })

  it('successfully returns the git branch for a valid path on a local workspace', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    const result = await getBranch(ctx, tempDir)
    expect(result).toBe('main-branch')
  })

  it('rejects the call on a remote workspace', async () => {
    mockWorkspace = { id: 'remote-ws', remoteServer: { url: 'http://foo' } }
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'remote-ws',
      webContentsId: 101,
    }

    await expect(getBranch(ctx, tempDir)).rejects.toThrow(
      'Get git branch is not available for remote workspaces'
    )
  })

  it('rejects the call if the workspace context is missing (fail-closed)', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: null,
      webContentsId: 101,
    }

    await expect(getBranch(ctx, tempDir)).rejects.toThrow(
      'Get git branch requires a workspace context'
    )
  })

  it('rejects the call if the workspace ID is invalid (fail-closed)', async () => {
    mockWorkspace = null
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'non-existent-ws',
      webContentsId: 101,
    }

    await expect(getBranch(ctx, tempDir)).rejects.toThrow(
      'Get git branch requires a valid workspace context'
    )
  })

  it('rejects path traversal or outside allowed directories', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    // A path outside home/tmp
    const outsidePath = '/etc/git-repo'

    await expect(getBranch(ctx, outsidePath)).rejects.toThrow(
      'Access denied: file path is outside allowed directories'
    )
  })

  it('returns null if the git command fails (e.g. directory is not a git repository)', async () => {
    mockExecSync = () => {
      throw new Error('fatal: not a git repository')
    }

    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    const result = await getBranch(ctx, tempDir)
    expect(result).toBeNull()
  })
})
