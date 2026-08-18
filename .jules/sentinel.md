## 2026-03-30 - Path traversal risk in `git.GET_BRANCH` RPC handlers
**Vulnerability:** Unsanitized `dirPath` user argument was directly passed to `execSync` options (`cwd: dirPath`), allowing path traversal or directory access outside allowed roots.
**Learning:** System handlers that accept directory paths from the renderer or RPC client must always validate directory boundaries and ensure local workspace assertions before running child process executions in `cwd`.
**Prevention:** Use `assertLocalWorkspace(ctx, ...)` and `await validateFilePath(resolve(dirPath))` on all RPC handlers performing file or process operations relative to path inputs.
