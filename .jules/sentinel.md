## 2026-07-05 - Command Injection in killShell
**Vulnerability:** The `killShell` method in `SessionManager.ts` used `child_process.exec` with unsanitized command strings to find and kill background processes, allowing for arbitrary command execution.
**Learning:** Using string interpolation with `exec` is inherently dangerous. Even with regex escaping for `pgrep`, shell metacharacters could still be interpreted by the shell that `exec` spawns.
**Prevention:** Always use `spawn` or `execFile` which do not invoke a shell by default, and pass arguments as an array.
