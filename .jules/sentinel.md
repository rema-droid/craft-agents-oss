## 2025-06-29 - [Command Injection in killShell]

**Vulnerability:** A command injection vulnerability existed in the `killShell` method of `SessionManager`. The code used `child_process.exec` with a command string containing user-controlled (but insufficiently escaped) process commands, allowing execution of arbitrary shell commands (e.g., using `;` or `&`).

**Learning:** Regex-based escaping of shell metacharacters is often insufficient for `child_process.exec` because shell interpretation is complex and varies by platform. Even if regex-escaped for one shell, another shell might interpret different characters. Additionally, `pkill -f` or `pgrep -f` with a malicious pattern could match unintended processes.

**Prevention:** Always use `child_process.spawn` with an argument array instead of `child_process.exec` with a command string when dealing with potentially tainted data. This bypasses the shell entirely for the executable invocation. For process termination, use native `process.kill(pid)` after validating that the PID is a positive integer, rather than executing a `kill` shell command.
