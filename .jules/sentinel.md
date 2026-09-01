## 2025-05-18 - Unvalidated Directory Path in git.GET_BRANCH RPC Handler

**Vulnerability:** The `git.GET_BRANCH` RPC handler executed `git rev-parse --abbrev-ref HEAD` with an unvalidated `dirPath` as `cwd` via `execSync`, allowing potential path traversal and unauthorized directory state checking outside authorized workspace paths or on remote workspaces.
**Learning:** System RPC handlers that accept filesystem path arguments must enforce both workspace type validation (`assertLocalWorkspace`) and directory path sanitization (`validateFilePath`) before passing paths to process-spawning functions like `execSync`.
**Prevention:** Always apply the dual-guard pattern (`assertLocalWorkspace` + `validateFilePath`) to any RPC handlers accepting directory or file paths before executing filesystem or shell operations.
