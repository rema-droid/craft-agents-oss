import { describe, expect, it, beforeAll, afterAll } from 'bun:test'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'
import { registerSystemCoreHandlers } from './system'
import { homedir, tmpdir } from 'os'
import { join } from 'path'
import { execSync } from 'child_process'
import { mkdirSync, rmSync } from 'fs'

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
  const testRepoDir = join(tmpdir(), 'craft-test-git-repo-' + Date.now())

  beforeAll(() => {
    mkdirSync(testRepoDir, { recursive: true })
    execSync('git init -b test-branch-name', { cwd: testRepoDir })
    execSync('git config user.email "test@example.com"', { cwd: testRepoDir })
    execSync('git config user.name "Test"', { cwd: testRepoDir })
    execSync('git commit --allow-empty -m "initial"', { cwd: testRepoDir })
  })

  afterAll(() => {
    try {
      rmSync(testRepoDir, { recursive: true, force: true })
    } catch {}
  })

  it('returns exact git branch for a valid git repository directory in allowed path', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = { clientId: 'c1', workspaceId: 'ws-local', webContentsId: 1 }

    const result = await getBranch(ctx, testRepoDir)
    expect(result).toBe('test-branch-name')
  })

  it('returns null for forbidden paths outside allowed directories', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = { clientId: 'c1', workspaceId: 'ws-local', webContentsId: 1 }

    const result = await getBranch(ctx, '/etc')
    expect(result).toBeNull()
  })

  it('returns null for sensitive file patterns inside home directory', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = { clientId: 'c1', workspaceId: 'ws-local', webContentsId: 1 }

    const result = await getBranch(ctx, join(homedir(), '.ssh'))
    expect(result).toBeNull()
  })
})
