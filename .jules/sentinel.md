## 2025-05-22 - [Path Traversal in RPC Handlers]
**Vulnerability:** The `git.GET_BRANCH`, `fs.LIST_DIRECTORY`, and `fs.SEARCH` RPC handlers accepted unsanitized path inputs, potentially allowing unauthorized directory probing or information disclosure beyond allowed boundaries.
**Learning:** While `validateFilePath` was already used in high-impact handlers like `file.READ`, it was missing from other filesystem-interacting RPCs, demonstrating an inconsistent application of the security perimeter.
**Prevention:** Establish a project-wide pattern where all RPC handlers receiving filesystem paths MUST pass them through `validateFilePath` before any interaction. Centralize these handlers and audit them against a checklist of security-sensitive operations.
