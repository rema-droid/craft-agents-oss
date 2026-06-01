## 2025-05-14 - Shell Injection in Process Termination
**Vulnerability:** Use of `child_process.exec` with string interpolation in `SessionManager.killShell` allowed arbitrary command execution if an attacker could control the background shell command string.
**Learning:** Even with regex-based escaping of special characters, `exec` remains risky because shell metacharacters can still break the interpolation. `spawn` with an argument array is the robust defense.
**Prevention:** Avoid `exec` for commands with dynamic arguments; use `spawn` or `execFile` with argument arrays, and prefer native APIs like `process.kill` for process management.

## 2025-05-14 - Insufficient Path Validation in RPC Handlers
**Vulnerability:** The `git.GET_BRANCH` RPC handler lacked input validation for the directory path, potentially allowing directory probing or unauthorized information disclosure.
**Learning:** Security-sensitive RPC handlers must always validate file/directory paths and ensure they operate within allowed boundaries (e.g., using `validateFilePath`).
**Prevention:** Implement a standard path validation utility and apply it consistently to all RPC handlers that accept filesystem paths.
