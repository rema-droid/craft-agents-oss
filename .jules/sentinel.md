## 2025-05-15 - RPC Filesystem Guard Unification
**Vulnerability:** Several RPC handlers (`git.GET_BRANCH`, `fs.SEARCH`, `fs.LIST_DIRECTORY`) were performing filesystem operations on user-provided paths without consistent validation or workspace context enforcement.
**Learning:** Security guards like `validateFilePath` and `assertLocalWorkspace` should be centralized in a utilities module to ensure consistent application across both Electron and server-core RPC handlers.
**Prevention:** Always use the `assertLocalWorkspace` followed by `await validateFilePath(path)` pattern for any RPC handler that interacts with the local filesystem to prevent directory traversal and unauthorized execution on remote workspaces.
