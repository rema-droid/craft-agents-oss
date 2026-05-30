## 2025-05-22 - Shell Injection in Process Termination
**Vulnerability:** The `killShell` method used `child_process.exec` with string interpolation and insufficient regex escaping (`pgrep -f "${escapedCommand}"`), allowing shell injection via double quotes (e.g., `foo" ; touch /tmp/exploit #`).
**Learning:** Even with regex-based escaping of shell metacharacters, `exec` remains dangerous because shell-specific characters (like double quotes) can break the command string interpolation depending on how the shell parses it.
**Prevention:** Always use `child_process.spawn` or `child_process.execFile` with an argument array instead of `exec` with a string. For process termination, prefer native `process.kill(pid)` over spawning external `kill` binaries.

## 2025-05-22 - Path Traversal in Git RPC Handler
**Vulnerability:** The `git.GET_BRANCH` RPC handler accepted a `dirPath` from the renderer and passed it directly to `execSync('git ...', { cwd: dirPath })` without sanitization.
**Learning:** RPC handlers that interact with the filesystem or shell must always treat input paths as untrusted, even if they seem intended for a specific purpose (like a git command).
**Prevention:** Centralize path sanitization logic (e.g., `validateFilePath`) that enforces allowed directory boundaries and blocks sensitive patterns (like `.ssh/`, `.env`), and apply it to ALL handlers accepting paths.
