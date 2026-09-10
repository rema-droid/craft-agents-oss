import { describe, expect, it, afterAll } from 'bun:test'
import { mkdtempSync, rmSync } from 'fs'
import { join } from 'path'
import { tmpdir } from 'os'
import { execSync } from 'child_process'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'
import { registerSystemCoreHandlers } from './system'

function createGitBranchTestHarness(overrides?: { workspaceId?: string | null }) {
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
  const tempDir = mkdtempSync(join(tmpdir(), 'git-test-'))
  execSync('git init -b main', { cwd: tempDir, stdio: 'ignore' })
  execSync('git config user.email "test@example.com"', { cwd: tempDir, stdio: 'ignore' })
  execSync('git config user.name "Test"', { cwd: tempDir, stdio: 'ignore' })
  execSync('git commit --allow-empty -m "initial"', { cwd: tempDir, stdio: 'ignore' })

  afterAll(() => {
    try {
      rmSync(tempDir, { recursive: true, force: true })
    } catch {
      // ignore
    }
  })

  it('returns current git branch for a valid git repo in tempdir', async () => {
    const { getBranch, ctx } = createGitBranchTestHarness()
    const result = await getBranch(ctx, tempDir)
    expect(result).toBe('main')
  })

  it('returns null for illegal/disallowed directory path traversal', async () => {
    const { getBranch, ctx } = createGitBranchTestHarness()
    const result = await getBranch(ctx, '/etc')
    expect(result).toBeNull()
  })

  it('returns null for relative non-absolute directory paths', async () => {
    const { getBranch, ctx } = createGitBranchTestHarness()
    const result = await getBranch(ctx, 'some/relative/path')
    expect(result).toBeNull()
  })
})
