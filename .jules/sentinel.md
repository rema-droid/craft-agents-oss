## 2025-05-18 - Path Traversal Protection for `git.GET_BRANCH` RPC Handler
**Vulnerability:** Unvalidated `dirPath` input was passed directly as `cwd` to `execSync('git rev-parse --abbrev-ref HEAD')` in `git.GET_BRANCH` handlers across core and electron RPC services, allowing clients to pass arbitrary or out-of-bounds filesystem paths.
**Learning:** Functions executing child processes (`execSync`) using user or client-provided directory paths as `cwd` present path traversal vulnerabilities if `cwd` is not checked against allowed directories.
**Prevention:** Always validate directory paths with `validateFilePath` (and `assertLocalWorkspace` for server-core RPC endpoints) before setting `cwd` in subprocess execution context.
