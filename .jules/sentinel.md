## 2025-02-14 - Secured Git Branch RPC Handler
**Vulnerability:** Unsanitized user inputs in filesystem/shell RPC actions. Specifically, the `git.GET_BRANCH` RPC handler executed shell commands (`execSync` of git rev-parse) using a user-specified path (`dirPath` as `cwd`) without validating the path or checking workspace locality.
**Learning:** System operations executing native binaries with dynamic path arguments can bypass authorization boundaries if not guarded.
**Prevention:** Always use the dual-guard pattern (`assertLocalWorkspace` + `validateFilePath`) on any filesystem/system action taking paths as arguments, and execute validation outside `try/catch` blocks so errors are not silently ignored.
