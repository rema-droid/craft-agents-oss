## 2025-03-24 - Secure Process Termination and RPC Guards
**Vulnerability:** Shell injection in `killShell` via `exec` and unvalidated filesystem access in `git.GET_BRANCH` handler.
**Learning:** Even when using `spawn` to bypass shell interpretation, utilities like `pgrep` may still interpret arguments as regex, requiring explicit escaping of user-provided strings. Furthermore, RPC handlers performing filesystem actions (like `git rev-parse`) must be consistently protected by both workspace checks (`assertLocalWorkspace`) and path validation (`validateFilePath`).
**Prevention:** Always use `spawn` with argument arrays for subprocesses. Regex-escape literal search patterns for `pgrep`. Centralize and enforce workspace/path guards for all filesystem-touching RPCs.
