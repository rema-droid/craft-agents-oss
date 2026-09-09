## 2025-05-18 - Path Traversal & Unvalidated Working Directory in git.GET_BRANCH
**Vulnerability:** The `git.GET_BRANCH` RPC handler executed `execSync('git rev-parse --abbrev-ref HEAD', { cwd: dirPath })` using unvalidated `dirPath` parameters directly from client requests, bypassing path traversal checks (`validateFilePath`) and remote workspace restrictions (`assertLocalWorkspace`).
**Learning:** Handlers executing child process commands with `cwd` or path arguments must enforce path validation and local workspace constraints before invocation.
**Prevention:** Always wrap filesystem or subprocess `cwd` parameters with `assertLocalWorkspace` and `validateFilePath(resolve(path))` dual-guard patterns across both server-core and Electron system RPC modules.
