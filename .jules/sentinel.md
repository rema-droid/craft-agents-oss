## 2026-03-26 - Securing `git.GET_BRANCH` against Path Traversal and Remote Workspace Actions
**Vulnerability:** The `git.GET_BRANCH` RPC handler took an arbitrary `dirPath` string and executed `git rev-parse --abbrev-ref HEAD` with `cwd: dirPath` without validating whether `dirPath` was an allowed directory or restricting remote workspaces.
**Learning:** `execSync` commands with arbitrary `cwd` inputs can lead to unauthorized directory inspection or unexpected process execution contexts if paths are not strictly sanitized and validated against allowed local workspace/home directories.
**Prevention:** Always wrap filesystem and shell RPC handlers with the dual-guard pattern (`assertLocalWorkspace` and `validateFilePath`) before passing paths to subprocess execution parameters like `cwd`.
