import { describe, test, expect, mock, beforeEach } from 'bun:test'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import { registerSystemCoreHandlers } from './system'
import type { HandlerDeps } from '../handler-deps'
import type { RpcServer, RpcContext } from '@craft-agent/server-core/transport'

// Mock getWorkspaceByNameOrId
mock.module('@craft-agent/shared/config', () => ({
  getWorkspaceByNameOrId: (id: string) => {
    if (id === 'remote-ws') {
      return { id: 'remote-ws', remoteServer: { url: 'https://remote.example.com' } }
    }
    return { id: 'local-ws' }
  },
  getGitBashPath: () => null,
  setGitBashPath: () => {},
  clearGitBashPath: () => {},
}))

describe('registerSystemCoreHandlers git.GET_BRANCH security', () => {
  let handlers: Map<string, Function>
  let mockServer: RpcServer
  let mockDeps: HandlerDeps

  beforeEach(() => {
    handlers = new Map()
    mockServer = {
      handle: (channel: string, handler: Function) => {
        handlers.set(channel, handler)
      },
      push: () => {},
    } as unknown as RpcServer

    mockDeps = {
      windowManager: null,
      platform: {
        logger: { info: () => {}, error: () => {} },
        isPackaged: false,
      },
    } as unknown as HandlerDeps

    registerSystemCoreHandlers(mockServer, mockDeps)
  })

  test('git.GET_BRANCH rejects remote workspaces', async () => {
    const handler = handlers.get(RPC_CHANNELS.git.GET_BRANCH)
    expect(handler).toBeDefined()

    const ctx: RpcContext = {
      clientId: 'c1',
      workspaceId: 'remote-ws',
    } as RpcContext

    const result = await handler!(ctx, '/some/path')
    expect(result).toBeNull()
  })

  test('git.GET_BRANCH rejects unauthorized path traversal outside allowed directories', async () => {
    const handler = handlers.get(RPC_CHANNELS.git.GET_BRANCH)
    expect(handler).toBeDefined()

    const ctx: RpcContext = {
      clientId: 'c1',
      workspaceId: 'local-ws',
    } as RpcContext

    const result = await handler!(ctx, '/etc/passwd')
    expect(result).toBeNull()
  })

  test('git.GET_BRANCH rejects sensitive credential file path', async () => {
    const handler = handlers.get(RPC_CHANNELS.git.GET_BRANCH)
    expect(handler).toBeDefined()

    const ctx: RpcContext = {
      clientId: 'c1',
      workspaceId: 'local-ws',
    } as RpcContext

    const result = await handler!(ctx, '~/.aws/credentials')
    expect(result).toBeNull()
  })
})
