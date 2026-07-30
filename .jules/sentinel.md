# Sentinel's Journal - Critical Learnings

## 2026-03-26 - Dual-Guard RPC Path Security
**Vulnerability:** Path-traversal and unauthorized filesystem operations on remote or sensitive local workspaces via insecure RPC handlers. Specifically, when `validateFilePath` is wrapped in standard `try/catch` handler logic, any security exception is incorrectly suppressed, causing the handler to fail-open with a fallback/null return instead of propagating the security violation.
**Learning:** RPC handlers like `git.GET_BRANCH` executed system shell commands or read file structures without ensuring that:
1. The action was restricted to local workspaces (via `assertLocalWorkspace`).
2. The target path was fully normalized, symlink-resolved, and verified against forbidden/sensitive directories (via `validateFilePath`).
Wrapping `validateFilePath` inside the standard `try/catch` of handlers meant access-denied or path-traversal errors were silently handled and masked as "success with null/empty results" instead of halting execution securely.
**Prevention:** Always implement a fail-closed dual-guard pattern at the beginning of RPC handlers performing system/filesystem actions:
```typescript
assertLocalWorkspace(ctx, 'Action name')
const safePath = await validateFilePath(resolve(inputPath))
```
These security guards MUST be called outside and prior to any `try/catch` block that suppresses errors, ensuring security violations are cleanly propagated as exceptions back to the client.
