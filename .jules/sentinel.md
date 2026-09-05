## 2025-05-18 - Path traversal risk in process execution context (`cwd`) inside `git.GET_BRANCH`
**Vulnerability:** Unvalidated `dirPath` parameters passed directly as process working directories (`cwd`) to `execSync` in RPC handlers allow unauthorized path access and path traversal.
**Learning:** System handlers executing subprocesses using target directory parameters must apply `validateFilePath(dirPath)` and `assertLocalWorkspace(ctx, ...)` before calling `execSync`.
**Prevention:** Always apply the dual guard pattern (`assertLocalWorkspace` + `validateFilePath`) on all file system and path-based process execution RPC handlers.
