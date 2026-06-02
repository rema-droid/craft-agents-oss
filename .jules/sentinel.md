# Sentinel Journal

This journal records critical security learnings discovered during the development of this project.

## 2025-05-14 - [Shell Injection in killShell]
**Vulnerability:** Use of `child_process.exec` with string interpolation for `pgrep` and `kill` commands in `SessionManager.ts` allowed for shell injection.
**Learning:** Even when regex-based escaping is applied to parts of the command string, `exec` remains dangerous because shell metacharacters can still break out of the intended command structure.
**Prevention:** Always prefer `spawn` or `execFile` with an argument array instead of `exec` with a command string. Use native Node.js APIs (like `process.kill`) when available.
