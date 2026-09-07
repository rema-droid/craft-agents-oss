## 2025-05-18 - Path Traversal Protection for git.GET_BRANCH
**Vulnerability:** The `git.GET_BRANCH` RPC handler executed `git rev-parse --abbrev-ref HEAD` with `dirPath` directly passed as `cwd` without path validation or workspace locality check, allowing arbitrary directory path traversal and execution context probing.
**Learning:** System RPC handlers that accept filesystem paths and execute subcommands (like `git`) must validate paths against allowed base directories (`validateFilePath`) and verify local workspace constraints (`assertLocalWorkspace`).
**Prevention:** Always apply the dual-guard `assertLocalWorkspace` and `validateFilePath` validation pattern to all RPC handlers accepting path input before executing child processes or filesystem operations.
