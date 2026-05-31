## 2026-05-31 - [Secure Process Killing and RPC Sanitization]
**Vulnerability:** Shell injection in `killShell` and potential directory probing/path traversal in `git.GET_BRANCH` RPC handler.
**Learning:** Even with regex escaping, `child_process.exec` is risky because shell metacharacters can break the interpolation. `spawn` with an argument array is the robust defense. RPC handlers accepting paths must always use centralized sanitization like `validateFilePath` to enforce "fail-secure" directory boundaries.
**Prevention:** Avoid `exec` for commands with variable input; use `spawn` or `execFile` with distinct arguments. Always apply `validateFilePath` and workspace-type guards (like `assertLocalWorkspace`) to path-based RPC inputs.
