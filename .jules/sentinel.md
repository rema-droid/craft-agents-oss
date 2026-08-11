# Sentinel Security Journal

This journal documents critical security learnings, vulnerability discoveries, and prevention techniques implemented in Craft Agent.

## 2026-03-26 - Securing Execution Context Path Traversal in git.GET_BRANCH
**Vulnerability:** The `git.GET_BRANCH` RPC handler executed `execSync('git rev-parse --abbrev-ref HEAD', { cwd: dirPath })` using an unsanitized directory path supplied directly by client requests, completely bypassing the `validateFilePath` sandboxing checks. This allowed arbitrary directory access checks and path execution context traversal.
**Learning:** Security validation logic (like `validateFilePath` and `assertLocalWorkspace`) must be called before/outside of `try/catch` blocks that handle standard operational errors (e.g. `git` commands failing in non-git repos). Placing validation inside such blocks silently suppresses path traversal or access denied errors, converting them into a harmless falsy return instead of alerting the application of a security violation.
**Prevention:** Centralize context verification and file path resolution/sanitization before executing commands in that directory path. Always ensure validation routines run outside standard error-handling structures to prevent silent suppression of traversal attempts.
