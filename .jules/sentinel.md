## 2025-05-20 - Dual-Guard Validation on System Git Branch Handler
**Vulnerability:** The `RPC_CHANNELS.git.GET_BRANCH` RPC handlers in both `server-core` and `apps/electron` accepted unvalidated `dirPath` parameters directly into `cwd` for `execSync('git rev-parse ...')`, allowing potential path traversal and remote workspace file system execution.
**Learning:** System utility handlers that execute child processes or inspect local directories were missing path validation (`validateFilePath`) and local workspace guards (`assertLocalWorkspace`).
**Prevention:** Always apply `assertLocalWorkspace` and `validateFilePath` dual-guard checks to RPC endpoints that accept directory paths or run local child processes.
