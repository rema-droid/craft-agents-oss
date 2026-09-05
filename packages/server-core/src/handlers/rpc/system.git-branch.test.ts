import { describe, expect, it } from 'bun:test'
import { homedir } from 'os'
import { join } from 'path'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'
import { registerSystemCoreHandlers } from './system'

function createTestHarness(overrides?: { workspaceId?: string | null }) {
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

  const ctx: RequestContext = {
    clientId: 'client-1',
    workspaceId: overrides?.workspaceId ?? 'ws-1',
    webContentsId: 101,
  }

  return { getBranch, ctx }
}

describe('registerSystemCoreHandlers git.GET_BRANCH', () => {
  it('returns branch or null for a valid allowed directory in homedir', async () => {
    const { getBranch, ctx } = createTestHarness()
    const validPath = homedir()

    const result = await getBranch(ctx, validPath)
    expect(result === null || typeof result === 'string').toBe(true)
  })

  it('rejects forbidden paths outside allowed directories by returning null', async () => {
    const { getBranch, ctx } = createTestHarness()
    const forbiddenPath = '/etc'

    const result = await getBranch(ctx, forbiddenPath)
    expect(result).toBeNull()
  })

  it('rejects paths targeting sensitive files/folders by returning null', async () => {
    const { getBranch, ctx } = createTestHarness()
    const sensitivePath = join(homedir(), '.ssh')

    const result = await getBranch(ctx, sensitivePath)
    expect(result).toBeNull()
  })
})
