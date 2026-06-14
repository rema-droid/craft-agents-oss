## 2025-05-14 - [Securing Git Branch RPC Handler]
**Vulnerability:** The 'git.GET_BRANCH' RPC handler accepted a 'dirPath' and used it directly as 'cwd' in 'execSync', allowing for path traversal and execution in unauthorized directories.
**Learning:** Even when the command itself is hardcoded (e.g., 'git rev-parse'), allowing unsanitized paths in process execution options (like 'cwd') can lead to unauthorized information disclosure or unexpected behavior.
**Prevention:** Always sanitize and validate user-provided paths using central utilities like 'validateFilePath' and enforce workspace boundaries with 'assertLocalWorkspace' before using them in shell operations.
