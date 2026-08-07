# Sentinel Security Journal

## 2025-05-10 - git.GET_BRANCH RPC Path Traversal Hardening
**Vulnerability:** Path-traversal and unauthorized workspace access in the `git.GET_BRANCH` RPC handler. An attacker or hostile workspace could pass arbitrary path-traversed folders or sensitive files as `dirPath`, which would bypass directory limits and execute arbitrary `execSync` commands.
**Learning:** The `git.GET_BRANCH` handler took a directory path as input from the client/renderer, but lacked the `assertLocalWorkspace` and `validateFilePath` dual-guard verification. Furthermore, when implementing path validation, it is critical to call `validateFilePath` before any `try/catch` block that catches and returns a default/falsy value (like `null`), otherwise validation errors will be incorrectly suppressed and return falsy instead of throwing.
**Prevention:** Always apply the dual-guard verification pattern (`assertLocalWorkspace` + `validateFilePath`) on any RPC handler receiving file paths, and resolve the path relative to absolute form before validation. Always place `validateFilePath` calls *before/outside* any error-suppressing `try/catch` blocks.
