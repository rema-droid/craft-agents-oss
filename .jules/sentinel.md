## 2025-05-22 - Command Injection in killShell

**Vulnerability:** Command injection vulnerability in `killShell` method (SessionManager.ts) via unsanitized command strings used with `child_process.exec`. While regex-escaping was applied for the `pgrep` pattern, the use of `exec` meant the entire string was still subject to shell interpretation.

**Learning:** `child_process.exec` should be avoided for executing commands with variable input, even when parts are escaped. `child_process.spawn` combined with regex escaping for specific tool patterns (like `pgrep -f`) provides a much safer alternative by bypassing the shell entirely.

**Prevention:** Always prioritize `child_process.spawn` or `child_process.execFile` over `child_process.exec`. Ensure any arguments that are interpreted as regex (like `pgrep` patterns) are explicitly escaped even when using `spawn`. Additionally, always validate that PIDs are greater than 0 before calling `process.kill` to avoid accidentally signaling process groups.

## 2025-05-22 - Path Traversal in git.GET_BRANCH

**Vulnerability:** The `git.GET_BRANCH` RPC handler lacked mandatory path validation and workspace enforcement, allowing potentially malicious path inputs to be passed to a git command executed on the host.

**Learning:** All RPC handlers that perform filesystem operations MUST implement a dual-guard pattern: `assertLocalWorkspace` to reject actions on remote workspaces, followed by `validateFilePath` to resolve symlinks and block traversal of sensitive directories.

**Prevention:** Audit all handlers performing system or filesystem actions to ensure the `assertLocalWorkspace` + `validateFilePath` dual-guard pattern is consistently applied.
