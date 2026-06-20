## 2026-06-20 - Command Injection in Process Management
**Vulnerability:** Command injection in `killShell` via unsanitized input to `child_process.exec`.
**Learning:** Even with regex escaping for `pgrep -f`, using a shell-executing function like `exec` with string interpolation remains risky if shell-sensitive characters (like quotes) are not also escaped.
**Prevention:** Prefer `child_process.spawn` with an argument array to bypass the shell entirely, and use native `process.kill` with validated PIDs.
