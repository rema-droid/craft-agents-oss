## 2026-03-30 - Dual-Guard RPC Protection for Git Branch Retrieval
**Vulnerability:** Path traversal and unauthorized filesystem probing via unvalidated `dirPath` parameter passed to `cwd` in `git.GET_BRANCH` RPC handlers.
**Learning:** System handlers using path-dependent child processes (such as `git rev-parse`) must strictly enforce both workspace type validation (`assertLocalWorkspace`) and directory boundary checks (`validateFilePath`) before executing process operations.
**Prevention:** Always apply the dual-guard safety pattern (`assertLocalWorkspace` + `validateFilePath`) on any RPC handler taking user-supplied file or directory paths as input.
