## 2025-05-15 - Command Injection in Process Management
**Vulnerability:** Command injection in `killShell` method via `child_process.exec`. The stored command string was regex-escaped but still interpolated into a shell command, allowing potential bypass with certain shell metacharacters.
**Learning:** Even when regex-based escaping is applied to command strings for use with tools like `pgrep`, `child_process.exec` remains dangerous because shell metacharacters can still break the interpolation.
**Prevention:** Always use `child_process.spawn` with a distinct argument array when interacting with external binaries to avoid shell interpretation. Use native `process.kill` with explicit PID validation for termination instead of shell-based `kill` commands.
