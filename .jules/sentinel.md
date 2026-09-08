## 2025-05-20 - Path Traversal & Remote Workspace Isolation in git.GET_BRANCH
**Vulnerability:** The `git.GET_BRANCH` RPC handler executed `git rev-parse --abbrev-ref HEAD` with raw `dirPath` as `cwd` without checking workspace locality or path directory permissions.
**Learning:** Shell commands executing in arbitrary `cwd` can be invoked against forbidden directories or remote workspace context paths if not guarded by workspace assertion and path validation.
**Prevention:** Apply the `assertLocalWorkspace` and `validateFilePath` dual-guard pattern to all RPC handlers that take filesystem path parameters or execute subprocesses.
