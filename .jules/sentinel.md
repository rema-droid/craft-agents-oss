## 2025-05-20 - Enforce Dual-Guard Safety on RPC Handlers Accepting Filesystem Contexts
**Vulnerability:** `RPC_CHANNELS.git.GET_BRANCH` passed unvalidated `dirPath` directly into `cwd` of `child_process.execSync`, bypassing path traversal checks (`validateFilePath`) and remote workspace checks (`assertLocalWorkspace`).
**Learning:** Handlers executing subprocesses or accessing filesystem paths must consistently apply both `assertLocalWorkspace` (to guard against remote workspace execution) and `validateFilePath(resolve(...))` (to prevent path traversal and sensitive directory access).
**Prevention:** Always pair `assertLocalWorkspace` with `validateFilePath` when handling filesystem parameters in RPC handlers across both Electron main process handlers and server-core RPC handlers.
