import { describe, expect, it, mock } from 'bun:test'
import { homedir } from 'os'
import { join } from 'path'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'
import { registerSystemCoreHandlers } from './system'

// Mock getWorkspaceByNameOrId to simulate local vs remote workspaces
mock.module('@craft-agent/shared/config', () => {
  return {
    getWorkspaceByNameOrId: (id: string) => {
      if (id === 'remote-ws') {
        return { id: 'remote-ws', remoteServer: { url: 'https://remote.example.com' } }
      }
      return { id: 'local-ws', rootPath: homedir() }
    },
    getGitBashPath: () => null,
    setGitBashPath: () => {},
    clearGitBashPath: () => {},
  }
})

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

describe('git.GET_BRANCH handler security checks', () => {
  it('allows checking git branch in a valid local workspace directory', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    // Call with the repo root directory (which is in home dir / allowed)
    const result = await getBranch(ctx, process.cwd())
    // Should execute and return string or null without throwing security error
    expect(result === null || typeof result === 'string').toBe(true)
  })

  it('rejects remote workspace context', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'remote-ws',
      webContentsId: 101,
    }

    await expect(getBranch(ctx, process.cwd())).rejects.toThrow(
      'Get git branch is not available for remote workspaces'
    )
  })

  it('returns null when path is outside allowed directories or sensitive file', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    // A path outside home / tmp directory, or sensitive pattern like .ssh
    const sshPath = join(homedir(), '.ssh')
    const result = await getBranch(ctx, sshPath)
    // The handler catches errors (including validateFilePath error) and returns null
    expect(result).toBeNull()
  })
})
