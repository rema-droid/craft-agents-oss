## 2025-05-14 - Harden RPC handlers and expand blocked env vars
**Vulnerability:** Potential path traversal and credential leakage via RPC handlers (e.g., git.GET_BRANCH) and environment variable leakage to subprocesses (MCP/sandboxed scripts).
**Learning:** RPC handlers performing filesystem operations on the server must explicitly validate that the workspace is local and that the paths are sanitized and non-sensitive. Also, keep BLOCKED_ENV_VARS synchronized across different packages that spawn subprocesses.
**Prevention:** Always use the dual-guard pattern (assertLocalWorkspace + validateFilePath) for filesystem-touching RPCs. Centralize security utilities like assertLocalWorkspace in a shared utility file.
