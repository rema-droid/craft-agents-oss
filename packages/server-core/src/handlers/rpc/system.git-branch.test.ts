import { beforeEach, describe, expect, it, mock } from 'bun:test'
import * as childProcess from 'child_process'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import { resolve, join } from 'path'
import { homedir } from 'os'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'

const execSyncMock = mock((..._args: any[]) => 'feature/security-hardening\n')

mock.module('child_process', () => ({
  ...childProcess,
  execSync: execSyncMock,
}))

let mockWorkspace: { remoteServer?: string } | null = null

mock.module('@craft-agent/shared/config', () => ({
  getWorkspaceByNameOrId: () => mockWorkspace,
  getGitBashPath: () => null,
  setGitBashPath: () => {},
  clearGitBashPath: () => {},
}))

describe('registerSystemCoreHandlers git.GET_BRANCH', () => {
  let handlers = new Map<string, HandlerFn>()

  beforeEach(async () => {
    handlers.clear()
    execSyncMock.mockClear()
    mockWorkspace = null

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

    const { registerSystemCoreHandlers } = await import('./system')
    registerSystemCoreHandlers(server, deps)
  })

  it('successfully returns the git branch for a valid local path', async () => {
    const getBranch = handlers.get(RPC_CHANNELS.git.GET_BRANCH)
    expect(getBranch).toBeTruthy()

    const validPath = join(homedir(), 'my-git-repo')
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'ws-1',
      webContentsId: 101,
    }

    mockWorkspace = { remoteServer: undefined } // Local workspace

    const result = await getBranch!(ctx, validPath)
    expect(result).toBe('feature/security-hardening')
    expect(execSyncMock).toHaveBeenCalledTimes(1)
    const calls = execSyncMock.mock.calls as any[][]
    expect(calls[0][0]).toBe('git rev-parse --abbrev-ref HEAD')
    expect(calls[0][1].cwd).toBe(resolve(validPath))
  })

  it('fails when workspace is remote (assertLocalWorkspace guard)', async () => {
    const getBranch = handlers.get(RPC_CHANNELS.git.GET_BRANCH)
    expect(getBranch).toBeTruthy()

    const validPath = join(homedir(), 'my-git-repo')
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'ws-remote',
      webContentsId: 101,
    }

    mockWorkspace = { remoteServer: 'https://remote.server' } // Remote workspace

    await expect(getBranch!(ctx, validPath)).rejects.toThrow('Get git branch is not available for remote workspaces')
    expect(execSyncMock).not.toHaveBeenCalled()
  })

  it('fails when path is outside allowed directories (validateFilePath guard)', async () => {
    const getBranch = handlers.get(RPC_CHANNELS.git.GET_BRANCH)
    expect(getBranch).toBeTruthy()

    const invalidPath = '/etc/unauthorized-dir'
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'ws-1',
      webContentsId: 101,
    }

    mockWorkspace = { remoteServer: undefined } // Local workspace

    await expect(getBranch!(ctx, invalidPath)).rejects.toThrow('Access denied')
    expect(execSyncMock).not.toHaveBeenCalled()
  })

  it('fails when path targets a sensitive file (validateFilePath guard)', async () => {
    const getBranch = handlers.get(RPC_CHANNELS.git.GET_BRANCH)
    expect(getBranch).toBeTruthy()

    const sensitivePath = join(homedir(), '.ssh/id_rsa')
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'ws-1',
      webContentsId: 101,
    }

    mockWorkspace = { remoteServer: undefined } // Local workspace

    await expect(getBranch!(ctx, sensitivePath)).rejects.toThrow('Access denied')
    expect(execSyncMock).not.toHaveBeenCalled()
  })
})
