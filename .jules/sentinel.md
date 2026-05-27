## 2025-05-15 - Command Injection in Process Termination
**Vulnerability:** Command injection via insecure `exec` usage in `killShell`. The `killShell` method used `child_process.exec` with string interpolation to call `pgrep` and `kill`, allowing arbitrary command execution if the stored shell command contained shell metacharacters.
**Learning:** Even when attempts are made to escape inputs (e.g., using regex-based escaping), `exec` remains inherently dangerous when handling complex or potentially attacker-controlled strings because it spawns a shell.
**Prevention:** Always prefer `spawn` with an argument array over `exec` with a command string. Use native Node.js APIs (like `process.kill`) instead of spawning external binaries when a robust native alternative exists.
