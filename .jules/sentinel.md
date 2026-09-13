## 2026-03-01 - Prevent Path Traversal in Git Branch Handler CWD Execution
**Vulnerability:** The `git.GET_BRANCH` RPC channel handler accepted an arbitrary directory path (`dirPath`) from clients and passed it directly to `execSync('git rev-parse ...', { cwd: dirPath })` without checking if `dirPath` was restricted to allowed user directories or local workspaces.
**Learning:** Process execution functions taking `cwd` options (such as `execSync`) can leak directory state or trigger uncontrolled path resolution if passed arbitrary client-supplied paths.
**Prevention:** Always validate all file and directory paths passed to subprocess invocation or filesystem APIs using `validateFilePath` (and `assertLocalWorkspace` where appropriate) before execution.
