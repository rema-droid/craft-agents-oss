## 2025-05-15 - [Shell Injection in Process Termination]
**Vulnerability:** Using `child_process.exec` with string interpolation to run `pgrep` and `kill` commands based on stored user-controlled command strings.
**Learning:** Even with regex escaping, `exec` invokes a shell which can interpret special characters (e.g. `;`, `&`, `|`) if they are not perfectly sanitized for all possible shell environments. Native Node.js APIs like `process.kill` and argument-array based `spawn` bypass the shell entirely and are significantly more secure.
**Prevention:** Always prefer native Node.js APIs for process management. When spawning external binaries, use `spawn` or `execFile` with argument arrays instead of `exec` with string interpolation.
