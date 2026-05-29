## 2026-05-29 - Secure Process Termination in SessionManager
**Vulnerability:** The `killShell` method used `child_process.exec` with string interpolation to find and kill background processes, which was vulnerable to shell injection if a command contained metacharacters (e.g., double quotes).
**Learning:** Even with regex-based escaping, `exec` remains risky due to shell-specific behavior. `spawn` with an argument array is a robust defense against injection. Additionally, native Node.js APIs like `process.kill` should always be preferred over spawning external `kill` binaries for security and reliability.
**Prevention:** Avoid `exec` for command execution with dynamic inputs. Use `spawn` or `execFile` with argument arrays. Prefer native Node.js APIs for process management.

## 2026-05-29 - Path Validation in git.GET_BRANCH RPC Handler
**Vulnerability:** The `git.GET_BRANCH` RPC handler accepted an unsanitized `dirPath` input, which could be used for path traversal or to probe for the existence of sensitive directories on the server.
**Learning:** RPC handlers that interact with the filesystem must always sanitize and validate paths using centralized utilities like `validateFilePath`. Even seemingly benign operations like getting a git branch can leak information if paths are not restricted to allowed directories.
**Prevention:** Always apply `validateFilePath` to user-provided paths in RPC handlers. Use `assertLocalWorkspace` to prevent filesystem operations on remote workspaces where local paths are not applicable.
