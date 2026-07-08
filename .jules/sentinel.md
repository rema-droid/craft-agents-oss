# Sentinel's Journal

## 2025-05-15 - Command Injection in killShell
**Vulnerability:** Command injection vulnerability in `SessionManager.killShell` via `child_process.exec`.
**Learning:** Using `child_process.exec` to run system commands with string interpolation is highly risky. Even with regex-based escaping, shell metacharacters like `;`, `&`, or `"` can be used to break out of the intended command if the input isn't perfectly sanitized for the specific shell being used.
**Prevention:** Always prefer `child_process.spawn` or `child_process.execFile` when executing external commands with arguments. These methods pass arguments as an array and do not invoke a shell by default, which mitigates command injection risks at the architectural level.
