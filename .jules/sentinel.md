# Sentinel Security Journal

This journal records critical security learnings and vulnerability patterns discovered in the Craft Agents codebase.

## 2025-05-15 - Secure Process Termination and Path Validation
**Vulnerability:** Shell injection risk in `killShell` via `child_process.exec` and potential path traversal/authorization bypass in `git.GET_BRANCH` handlers.
**Learning:** Even with string escaping, `exec` remains inherently riskier than `spawn` because it involves a shell interpreter. RPC handlers that accept file system paths must ALWAYS be wrapped in `validateFilePath` and `assertLocalWorkspace` (where applicable) to prevent information disclosure via path traversal or unauthorized workspace probing.
**Prevention:** 1. Prefer `child_process.spawn` or `child_process.execFile` with argument arrays over `child_process.exec`. 2. Use `process.kill(pid)` for signaling processes once PIDs are identified. 3. Mandate `validateFilePath` for all path-accepting RPC handlers.
