## 2025-05-15 - Command Injection in Process Management
**Vulnerability:** Shell injection in SessionManager's `killShell` method.
**Learning:** The code used `exec` to run `pgrep` and `kill` commands, concatenating a command string into the shell command. Although it had regex-based escaping, it didn't account for shell metacharacters like backticks or dollar signs, allowing for potential arbitrary command execution.
**Prevention:** Use `execFile` instead of `exec` to execute commands without a shell, passing arguments as an array. Prefer native Node.js methods like `process.kill()` over calling the system `kill` binary.
