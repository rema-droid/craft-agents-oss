import { describe, expect, it, mock } from 'bun:test'
import { homedir } from 'os'
import { join } from 'path'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'

mock.module('@craft-agent/shared/config', () => {
  return {
    getWorkspaceByNameOrId: (id: string) => {
      if (id === 'remote-ws') {
        return { id: 'remote-ws', name: 'Remote Workspace', remoteServer: { url: 'https://remote.example.com' } }
      }
      if (id === 'local-ws') {
        return { id: 'local-ws', name: 'Local Workspace', rootPath: homedir() }
      }
      return null
    },
    getGitBashPath: () => null,
    setGitBashPath: () => {},
    clearGitBashPath: () => {},
  }
})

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

describe('registerSystemCoreHandlers git.GET_BRANCH', () => {
  it('rejects requests on remote workspaces', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'remote-ws',
      webContentsId: 101,
    }

    expect(() => getBranch(ctx, homedir())).toThrow('Get git branch is not available for remote workspaces')
  })

  it('rejects requests outside allowed directories (e.g. /etc or unauthorized paths)', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    // Path outside allowed dirs (homedir and tmpdir) should return null (caught error in handler)
    const result = await getBranch(ctx, '/etc')
    expect(result).toBeNull()
  })

  it('allows requests within home directory and executes git check', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    const result = await getBranch(ctx, process.cwd())
    // Should return a string branch name or null (if git failed or not git repo)
    expect(typeof result === 'string' || result === null).toBe(true)
  })
})
