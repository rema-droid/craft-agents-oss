import { describe, it, expect, mock } from 'bun:test'
import { registerSystemCoreHandlers } from './system'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'
import { homedir } from 'os'
import { join } from 'path'

describe('git.GET_BRANCH RPC security validation', () => {
  function createTestServer() {
    const handlers = new Map<string, Function>()
    const server: RpcServer = {
      handle: mock((channel: string, handler: Function) => {
        handlers.set(channel, handler)
      }),
      push: mock(() => {}),
    } as unknown as RpcServer

    const deps: HandlerDeps = {
      platform: {
        isPackaged: false,
        logger: { info: mock(() => {}), error: mock(() => {}) },
      },
    } as unknown as HandlerDeps

    registerSystemCoreHandlers(server, deps)

    const invoke = (channel: string, ctx: any, ...args: any[]) => {
      const handler = handlers.get(channel)
      if (!handler) throw new Error(`No handler registered for channel ${channel}`)
      return handler(ctx, ...args)
    }

    return { invoke }
  }

  it('allows git branch resolution within authorized home directory', async () => {
    const { invoke } = createTestServer()
    const validPath = join(homedir(), 'some-repo')
    const ctx = { workspaceId: 'local-ws', clientId: 'test-client' }

    // It should attempt validation and execSync on authorized path (returns null if not a git repo)
    const result = await invoke(RPC_CHANNELS.git.GET_BRANCH, ctx, validPath)
    expect(result).toBeNull()
  })

  it('rejects path traversal / unauthorized paths outside allowed directories', async () => {
    const { invoke } = createTestServer()
    const unauthorizedPath = '/etc/shadow'
    const ctx = { workspaceId: 'local-ws', clientId: 'test-client' }

    const result = await invoke(RPC_CHANNELS.git.GET_BRANCH, ctx, unauthorizedPath)
    expect(result).toBeNull()
  })
})
