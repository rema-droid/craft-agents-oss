import { describe, expect, it, mock } from 'bun:test'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import { CLIENT_OPEN_PATH, CLIENT_SHOW_IN_FOLDER } from '@craft-agent/server-core/transport'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'
import { registerSystemCoreHandlers } from '../system'

// Mock getWorkspaceByNameOrId to simulate local vs remote workspaces
mock.module('@craft-agent/shared/config', () => ({
  getWorkspaceByNameOrId: (id: string) => {
    if (id === 'remote-ws') {
      return { id: 'remote-ws', remoteServer: { url: 'https://remote.example.com' } }
    }
    if (id === 'local-ws') {
      return { id: 'local-ws', rootPath: '/tmp/local-workspace' }
    }
    return null
  },
  getGitBashPath: () => null,
  setGitBashPath: () => {},
  clearGitBashPath: () => {},
}))

function createTestHarness() {
  const handlers = new Map<string, HandlerFn>()
  const invokeClientCalls: Array<{ clientId: string; channel: string; args: any[] }> = []

  const server: RpcServer = {
    handle(channel, handler) {
      handlers.set(channel, handler)
    },
    push() {},
    async invokeClient(clientId, channel, ...args) {
      invokeClientCalls.push({ clientId, channel, args })
      return { error: null }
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

  const openFile = handlers.get(RPC_CHANNELS.shell.OPEN_FILE)
  const showInFolder = handlers.get(RPC_CHANNELS.shell.SHOW_IN_FOLDER)

  if (!openFile || !showInFolder) {
    throw new Error('Handlers not registered properly')
  }

  return { openFile, showInFolder, invokeClientCalls }
}

describe('Electron System Core Handlers - Shell File Guards', () => {
  it('OPEN_FILE rejects execution when workspace is remote', async () => {
    const { openFile } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'remote-ws',
      webContentsId: 101,
    }

    await expect(openFile(ctx, '/tmp/file.txt')).rejects.toThrow(
      'Open file is not available for remote workspaces'
    )
  })

  it('SHOW_IN_FOLDER rejects execution when workspace is remote', async () => {
    const { showInFolder } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'remote-ws',
      webContentsId: 101,
    }

    await expect(showInFolder(ctx, '/tmp/file.txt')).rejects.toThrow(
      'Show in folder is not available for remote workspaces'
    )
  })

  it('OPEN_FILE invokes client openPath for local workspace', async () => {
    const { openFile, invokeClientCalls } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    await openFile(ctx, '/tmp/file.txt')

    expect(invokeClientCalls).toHaveLength(1)
    expect(invokeClientCalls[0].channel).toBe(CLIENT_OPEN_PATH)
    expect(invokeClientCalls[0].args[0]).toContain('file.txt')
  })

  it('SHOW_IN_FOLDER invokes client showInFolder for local workspace', async () => {
    const { showInFolder, invokeClientCalls } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    await showInFolder(ctx, '/tmp/file.txt')

    expect(invokeClientCalls).toHaveLength(1)
    expect(invokeClientCalls[0].channel).toBe(CLIENT_SHOW_IN_FOLDER)
    expect(invokeClientCalls[0].args[0]).toContain('file.txt')
  })
})
