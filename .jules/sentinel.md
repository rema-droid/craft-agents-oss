## 2025-05-20 - Unvalidated cwd path in `git.GET_BRANCH` RPC handler
**Vulnerability:** The `git.GET_BRANCH` RPC channel accepted an unvalidated `dirPath` string and passed it directly to `execSync('git rev-parse ...', { cwd: dirPath })`, allowing arbitrary directory execution context access and remote workspace inspection.
**Learning:** RPC handlers executing command-line utilities must validate working directories with `validateFilePath` and enforce local workspace context with `assertLocalWorkspace`.
**Prevention:** Always apply the `assertLocalWorkspace` + `validateFilePath` dual-guard pattern on any handler executing filesystem or child process commands with user/client supplied paths.
