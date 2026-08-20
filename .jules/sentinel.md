## 2025-05-20 - Dual-guard validation on git.GET_BRANCH RPC handler
**Vulnerability:** Path traversal risk when passing `dirPath` as execution working directory (`cwd`) to synchronous shell execution (`execSync`) in the `git.GET_BRANCH` RPC handler.
**Learning:** System RPC handlers receiving directory paths directly execute `git` or filesystem operations, making them vulnerable to path traversal or accessing sensitive user directories if not validated.
**Prevention:** Apply the standard dual-guard pattern (`assertLocalWorkspace` + `validateFilePath`) to all system RPC handlers taking directory or file path arguments.
