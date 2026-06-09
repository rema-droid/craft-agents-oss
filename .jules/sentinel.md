## 2025-05-14 - [Command Injection and Path Traversal in System Handlers]
**Vulnerability:** Use of `child_process.exec` with unsanitized command strings and lack of path validation in RPC handlers.
**Learning:** Shell-based process management and filesystem operations accepting raw strings are primary vectors for injection. Using `spawn` with argument arrays and centralized path validation utilities is essential.
**Prevention:** Always use `child_process.spawn` for external commands and apply `validateFilePath` to all path-based RPC inputs.
