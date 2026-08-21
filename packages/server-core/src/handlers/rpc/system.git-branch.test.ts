import { describe, it, expect, mock, beforeEach } from 'bun:test'
import { registerSystemCoreHandlers } from './system'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer, RpcContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'
import { homedir } from 'os'

// Mock getWorkspaceByNameOrId
mock.module('@craft-agent/shared/config', () => ({
  getWorkspaceByNameOrId: (id: string) => {
    if (id === 'remote-ws') {
      return { id: 'remote-ws', remoteServer: { url: 'https://example.com' } }
    }
    return { id: 'local-ws', rootPath: homedir() }
  },
  getGitBashPath: () => null,
  setGitBashPath: () => {},
  clearGitBashPath: () => {},
}))

describe('git.GET_BRANCH RPC handler security', () => {
  let handlers: Map<string, Function>
  let mockServer: RpcServer
  let mockDeps: HandlerDeps

  beforeEach(() => {
    handlers = new Map()
    mockServer = {
      handle: (channel: string, handler: Function) => {
        handlers.set(channel, handler)
      },
      push: mock(() => {}),
    } as unknown as RpcServer

    mockDeps = {
      platform: {
        logger: {
          info: mock(() => {}),
          error: mock(() => {}),
          warn: mock(() => {}),
          debug: mock(() => {}),
        },
      },
    } as unknown as HandlerDeps

    registerSystemCoreHandlers(mockServer, mockDeps)
  })

  it('rejects git.GET_BRANCH for remote workspaces', async () => {
    const handler = handlers.get(RPC_CHANNELS.git.GET_BRANCH)!
    const ctx: RpcContext = { clientId: 'client-1', workspaceId: 'remote-ws' }

    expect(handler(ctx, homedir())).rejects.toThrow('Get git branch is not available for remote workspaces')
  })

  it('returns null when path is outside allowed directories (e.g. path traversal)', async () => {
    const handler = handlers.get(RPC_CHANNELS.git.GET_BRANCH)!
    const ctx: RpcContext = { clientId: 'client-1', workspaceId: 'local-ws' }

    // /etc/passwd is outside user's home/tmp directory, validateFilePath throws, handler catches and returns null
    const result = await handler(ctx, '/etc/passwd')
    expect(result).toBeNull()
  })

  it('returns git branch name or null for valid local workspace directory', async () => {
    const handler = handlers.get(RPC_CHANNELS.git.GET_BRANCH)!
    const ctx: RpcContext = { clientId: 'client-1', workspaceId: 'local-ws' }

    const result = await handler(ctx, process.cwd())
    expect(typeof result === 'string' || result === null).toBe(true)
  })
})
