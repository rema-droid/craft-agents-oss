# Sentinel's Journal

## 2026-03-26 - Harden git.GET_BRANCH RPC Handler
**Vulnerability:** Path traversal and execution context risk in `git.GET_BRANCH` RPC handler when arbitrary directory paths are passed to `execSync` without validation.
**Learning:** System handlers that accept directory or file paths from RPC requests must assert local workspace status (`assertLocalWorkspace`) and validate that the resolved path is within allowed directories (`validateFilePath`) before passing it as `cwd` to process execution commands like `execSync`.
**Prevention:** Always apply the dual-guard pattern (`assertLocalWorkspace` + `validateFilePath`) to all RPC handlers that take file/directory paths and run local process execution commands or shell commands.
