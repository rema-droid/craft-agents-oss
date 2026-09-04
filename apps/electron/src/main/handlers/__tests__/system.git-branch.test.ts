import { describe, it, expect, mock, beforeEach } from 'bun:test'
import { registerSystemCoreHandlers } from '../system'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer } from '@craft-agent/server-core/transport'

mock.module('@craft-agent/shared/config', () => ({
  getWorkspaceByNameOrId: (id: string | null) => {
    if (id === 'remote-ws') {
      return { id: 'remote-ws', name: 'Remote', rootPath: '/remote', remoteServer: { url: 'http://remote' } }
    }
    return { id: 'local-ws', name: 'Local', rootPath: '/local' }
  },
  getGitBashPath: () => null,
  setGitBashPath: () => {},
  clearGitBashPath: () => {},
}))

describe('registerSystemCoreHandlers git.GET_BRANCH', () => {
  let handlers: Map<string, Function>
  let server: RpcServer

  beforeEach(() => {
    handlers = new Map()
    server = {
      handle: (channel: string, handler: Function) => {
        handlers.set(channel, handler)
      },
      push: mock(),
    } as unknown as RpcServer

    const deps = {
      platform: {
        logger: { info: mock(), error: mock(), debug: mock(), warn: mock() },
        isPackaged: false,
      },
      windowManager: null,
    } as any

    registerSystemCoreHandlers(server, deps)
  })

  it('rejects git branch lookup on remote workspaces', async () => {
    const handler = handlers.get(RPC_CHANNELS.git.GET_BRANCH)
    expect(handler).toBeDefined()

    const ctx = { workspaceId: 'remote-ws', clientId: 'c1' }
    const result = await handler!(ctx, '/remote/path')
    expect(result).toBeNull()
  })

  it('rejects path traversal / unallowed file paths', async () => {
    const handler = handlers.get(RPC_CHANNELS.git.GET_BRANCH)
    expect(handler).toBeDefined()

    const ctx = { workspaceId: 'local-ws', clientId: 'c1' }
    const result = await handler!(ctx, '/etc/passwd')
    expect(result).toBeNull()
  })
})
